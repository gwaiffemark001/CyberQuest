use serde::Serialize;
use std::{
    fs::{self, OpenOptions},
    io,
    net::{SocketAddr, TcpStream},
    path::PathBuf,
    process::{Child, Command, Stdio},
    sync::Mutex,
    thread,
    time::{Duration, Instant},
};
use tauri::{Manager, State};

struct DesktopSidecarState {
    inner: Mutex<DesktopSidecarInner>,
}

struct DesktopSidecarInner {
    child: Option<Child>,
    token: Option<String>,
    error: Option<String>,
}

#[derive(Serialize)]
struct DesktopSidecarInfo {
    address: String,
    token: String,
}

impl DesktopSidecarState {
    fn unavailable(error: impl Into<String>) -> Self {
        Self {
            inner: Mutex::new(DesktopSidecarInner {
                child: None,
                token: None,
                error: Some(error.into()),
            }),
        }
    }

    fn set_started(&self, child: Child, token: String) -> Result<(), String> {
        let mut inner = self
            .inner
            .lock()
            .map_err(|_| "The local sidecar state lock is unavailable.".to_owned())?;
        inner.child = Some(child);
        inner.token = Some(token);
        inner.error = None;
        Ok(())
    }

    fn set_unavailable(&self, error: String) -> Result<(), String> {
        let mut inner = self
            .inner
            .lock()
            .map_err(|_| "The local sidecar state lock is unavailable.".to_owned())?;
        inner.child = None;
        inner.token = None;
        inner.error = Some(error);
        Ok(())
    }

    fn start(resource_dir: PathBuf, app_data_dir: PathBuf) -> Result<(Child, String), String> {
        let sidecar_path = resource_dir.join("sidecar/cyberquest_sidecar.py");
        if !sidecar_path.is_file() || !resource_dir.join("labs/ranges").is_dir() {
            return Err(format!(
                "Packaged Linux sidecar resources are missing from {}.",
                resource_dir.display()
            ));
        }

        fs::create_dir_all(&app_data_dir)
            .map_err(|error| format!("Could not create CyberQuest app data directory: {error}"))?;
        set_private_directory_permissions(&app_data_dir)
            .map_err(|error| format!("Could not protect CyberQuest app data: {error}"))?;

        let token_path = app_data_dir.join("sidecar-token.txt");
        let database_path = app_data_dir.join("cyberquest.sqlite3");
        let log_path = app_data_dir.join("sidecar.log");
        let log = OpenOptions::new()
            .create(true)
            .append(true)
            .open(&log_path)
            .map_err(|error| format!("Could not open the local sidecar log: {error}"))?;
        set_private_file_permissions(&log_path)
            .map_err(|error| format!("Could not protect the local sidecar log: {error}"))?;
        let error_log = log
            .try_clone()
            .map_err(|error| format!("Could not duplicate the local sidecar log: {error}"))?;

        let mut command = Command::new("python3");
        command
            .arg("-u")
            .arg(&sidecar_path)
            .args(["--host", "127.0.0.1", "--port", "8765", "--allowed-origin"])
            .arg("http://tauri.localhost")
            .arg("--allowed-origin")
            .arg("tauri://localhost")
            .arg("--db")
            .arg(&database_path)
            .arg("--token-output")
            .arg(&token_path)
            .stdin(Stdio::null())
            .stdout(Stdio::from(log))
            .stderr(Stdio::from(error_log));

        configure_process_group(&mut command);
        configure_parent_death_signal(&mut command);
        let mut child = command
            .spawn()
            .map_err(|error| format!("Could not start the packaged Linux sidecar: {error}"))?;

        let address: SocketAddr = "127.0.0.1:8765".parse().expect("valid loopback address");
        let startup = (|| {
            let deadline = Instant::now() + Duration::from_secs(8);
            loop {
                if let Some(status) = child
                    .try_wait()
                    .map_err(|error| format!("Could not inspect Linux sidecar process: {error}"))?
                {
                    return Err(format!(
                        "The packaged Linux sidecar exited during startup ({status}). See {}.",
                        log_path.display()
                    ));
                }
                if TcpStream::connect_timeout(&address, Duration::from_millis(150)).is_ok() {
                    let token = fs::read_to_string(&token_path).map_err(|error| {
                        format!(
                            "The sidecar started but its private token could not be read: {error}"
                        )
                    })?;
                    if token.trim().is_empty() {
                        return Err("The sidecar started without writing its private token.".into());
                    }
                    fs::remove_file(&token_path).map_err(|error| {
                        format!("Could not remove the temporary sidecar token file: {error}")
                    })?;
                    return Ok(token.trim().to_owned());
                }
                if Instant::now() >= deadline {
                    return Err(format!(
                        "The packaged Linux sidecar did not open 127.0.0.1:8765 within 8 seconds. See {}.",
                        log_path.display()
                    ));
                }
                thread::sleep(Duration::from_millis(100));
            }
        })();
        match startup {
            Ok(token) => Ok((child, token)),
            Err(error) => {
                stop_process_group(&mut child);
                Err(error)
            }
        }
    }

    fn stop(&self) {
        let Ok(mut inner) = self.inner.lock() else {
            return;
        };
        let Some(child) = inner.child.as_mut() else {
            return;
        };

        stop_process_group(child);
        inner.child = None;
    }
}

#[tauri::command]
fn desktop_sidecar_info(
    state: State<'_, DesktopSidecarState>,
) -> Result<DesktopSidecarInfo, String> {
    let mut inner = state
        .inner
        .lock()
        .map_err(|_| "The local sidecar status lock is unavailable.".to_owned())?;
    let unavailable_error = inner
        .error
        .clone()
        .unwrap_or_else(|| "The local Linux sidecar is unavailable.".into());
    let child = inner.child.as_mut().ok_or(unavailable_error)?;
    if let Some(status) = child
        .try_wait()
        .map_err(|error| format!("Could not inspect local sidecar process: {error}"))?
    {
        return Err(format!(
            "The local Linux sidecar exited ({status}). Restart CyberQuest."
        ));
    }

    let token = inner.token.clone().ok_or_else(|| {
        "The local Linux sidecar did not provide an authentication token.".to_owned()
    })?;
    Ok(DesktopSidecarInfo {
        address: "http://127.0.0.1:8765".into(),
        token,
    })
}

fn set_private_directory_permissions(path: &PathBuf) -> io::Result<()> {
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(path, fs::Permissions::from_mode(0o700))?;
    }
    #[cfg(not(unix))]
    let _ = path;
    Ok(())
}

fn set_private_file_permissions(path: &PathBuf) -> io::Result<()> {
    #[cfg(unix)]
    {
        use std::os::unix::fs::PermissionsExt;
        fs::set_permissions(path, fs::Permissions::from_mode(0o600))?;
    }
    #[cfg(not(unix))]
    let _ = path;
    Ok(())
}

#[cfg(unix)]
fn configure_process_group(command: &mut Command) {
    use std::os::unix::process::CommandExt;
    command.process_group(0);
}

#[cfg(target_os = "linux")]
fn configure_parent_death_signal(command: &mut Command) {
    use std::os::unix::process::CommandExt;
    let parent_pid = std::process::id() as libc::pid_t;
    unsafe {
        command.pre_exec(move || {
            // These syscalls are async-signal-safe and guard the fork/exec parent-exit race.
            if libc::prctl(libc::PR_SET_PDEATHSIG, libc::SIGTERM) == -1 {
                return Err(io::Error::last_os_error());
            }
            if libc::getppid() != parent_pid {
                return Err(io::Error::new(
                    io::ErrorKind::BrokenPipe,
                    "CyberQuest closed before its sidecar could start.",
                ));
            }
            Ok(())
        });
    }
}

#[cfg(not(target_os = "linux"))]
fn configure_parent_death_signal(_command: &mut Command) {}

#[cfg(not(unix))]
fn configure_process_group(_command: &mut Command) {}

#[cfg(unix)]
fn stop_process_group(child: &mut Child) {
    let process_group = child.id() as libc::pid_t;
    unsafe {
        libc::kill(-process_group, libc::SIGINT);
    }
    let deadline = Instant::now() + Duration::from_secs(15);
    loop {
        match child.try_wait() {
            Ok(Some(_)) => return,
            Ok(None) if Instant::now() < deadline => thread::sleep(Duration::from_millis(100)),
            _ => break,
        }
    }
    unsafe {
        libc::kill(-process_group, libc::SIGKILL);
    }
    let _ = child.wait();
}

#[cfg(not(unix))]
fn stop_process_group(child: &mut Child) {
    let _ = child.kill();
    let _ = child.wait();
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .manage(DesktopSidecarState::unavailable(
            "The Linux sidecar has not started.",
        ))
        .invoke_handler(tauri::generate_handler![desktop_sidecar_info])
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }

            #[cfg(target_os = "linux")]
            {
                let state = app.state::<DesktopSidecarState>();
                match DesktopSidecarState::start(
                    app.path().resource_dir()?,
                    app.path().app_data_dir()?,
                ) {
                    Ok((child, token)) => {
                        state
                            .set_started(child, token)
                            .map_err(|error| io::Error::other(error))?;
                    }
                    Err(error) => {
                        state
                            .set_unavailable(error)
                            .map_err(|error| io::Error::other(error))?;
                    }
                }
            }

            #[cfg(not(target_os = "linux"))]
            {
                app.state::<DesktopSidecarState>()
                    .set_unavailable("The managed Linux sidecar provider is not available on this operating system.".into())
                    .map_err(io::Error::other)?;
            }
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while building CyberQuest desktop application");

    app.run(|app_handle, event| {
        if matches!(event, tauri::RunEvent::Exit) {
            app_handle.state::<DesktopSidecarState>().stop();
        }
    });
}
