const statusLabel = document.querySelector("#status");
const eventOutput = document.querySelector("#events");

fetch("/api/incident")
  .then(async (response) => {
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || `HTTP ${response.status}`);
    return result;
  })
  .then((incident) => {
    statusLabel.textContent =
      `${incident.event_count} synthetic events · ${incident.failed_signins} failed sign-ins · ` +
      `${incident.accounts_with_failures.length} affected accounts`;
    eventOutput.textContent = JSON.stringify(incident, null, 2);
  })
  .catch((error) => {
    statusLabel.textContent = `Could not load the internal event service: ${error.message}`;
    eventOutput.textContent = "";
  });
