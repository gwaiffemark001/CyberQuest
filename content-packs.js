/* CyberQuest content packs: validated JSON data only. Imported code is never evaluated. */
(() => {
  "use strict";
  const STORAGE_KEY = "cyberquest.content-packs.v1";
  const LEVELS = new Set(["BEGINNER", "FOUNDATION", "EASY", "INTERMEDIATE", "ADVANCED", "EXPERT"]);
  const MAX_FILE_BYTES = 2 * 1024 * 1024;
  const MAX_MODULES = 100;
  const MAX_LESSONS = 30;
  const MAX_TEXT = 12000;

  const isText = (value, max = MAX_TEXT) => typeof value === "string" && value.trim().length > 0 && value.length <= max;
  const isTextArray = (value, maxItems = 40) => Array.isArray(value) && value.length <= maxItems && value.every((item) => isText(item, 500));

  function validateModule(module) {
    if (!module || typeof module !== "object" || Array.isArray(module)) return "Each module must be an object.";
    for (const executableField of ["script", "entrypoint", "binary", "executable", "installCommand"]) {
      if (Object.prototype.hasOwnProperty.call(module, executableField)) return `Module ${module.id || "(unnamed)"}: executable field ${executableField} is not supported in a learning pack.`;
    }
    if (!/^[a-z0-9][a-z0-9-]{1,63}$/.test(module.id || "")) return "Module id must use 2–64 lowercase letters, numbers or hyphens.";
    if (!isText(module.title, 120)) return `Module ${module.id}: title is required (maximum 120 characters).`;
    if (!isText(module.level, 30) || !LEVELS.has(module.level.toUpperCase())) return `Module ${module.id}: level must be a recognized level.`;
    if (!isText(module.overview, 2000)) return `Module ${module.id}: overview is required (maximum 2,000 characters).`;
    if (!isTextArray(module.prerequisites || [], 30)) return `Module ${module.id}: prerequisites must be a short list of text identifiers.`;
    if (!isTextArray(module.coverage || [], 100)) return `Module ${module.id}: coverage must be a list of short topic labels.`;
    if (!Array.isArray(module.lessons) || module.lessons.length < 1 || module.lessons.length > MAX_LESSONS) return `Module ${module.id}: include between 1 and ${MAX_LESSONS} lessons.`;
    for (let index = 0; index < module.lessons.length; index += 1) {
      const lesson = module.lessons[index];
      if (!lesson || typeof lesson !== "object" || !isText(lesson.title, 160)) return `Module ${module.id}, lesson ${index + 1}: title is required.`;
      if (!isText(lesson.body || lesson.layers?.simple, MAX_TEXT)) return `Module ${module.id}, lesson ${index + 1}: provide body or a simple explanation.`;
      if (lesson.layers && (typeof lesson.layers !== "object" || Array.isArray(lesson.layers))) return `Module ${module.id}, lesson ${index + 1}: layers must be an object.`;
      if (lesson.layers) {
        for (const level of ["simple", "technical", "professional", "advanced"]) {
          if (lesson.layers[level] !== undefined && !isText(lesson.layers[level], MAX_TEXT)) return `Module ${module.id}, lesson ${index + 1}: ${level} layer must be text.`;
        }
      }
      for (const field of ["example", "exercise", "takeaway"]) {
        if (lesson[field] !== undefined && !isText(lesson[field], MAX_TEXT)) return `Module ${module.id}, lesson ${index + 1}: ${field} must be text.`;
      }
    }
    if (!isText(module.practice, MAX_TEXT)) return `Module ${module.id}: practice instructions are required.`;
    if (!isText(module.question, 1000)) return `Module ${module.id}: checkpoint question is required.`;
    if (!Array.isArray(module.options) || module.options.length < 2 || module.options.length > 8 || !module.options.every((item) => isText(item, 500))) return `Module ${module.id}: provide 2–8 answer options.`;
    if (!Number.isInteger(module.answer) || module.answer < 0 || module.answer >= module.options.length) return `Module ${module.id}: answer must point to an existing option.`;
    if (!isText(module.explanation, 2000)) return `Module ${module.id}: checkpoint explanation is required.`;
    if (module.references !== undefined && !isTextArray(module.references, 20)) return `Module ${module.id}: references must be a list of text entries.`;
    if (module.projects !== undefined && !isTextArray(module.projects, 20)) return `Module ${module.id}: projects must be a list of text entries.`;
    return null;
  }

  function validatePack(pack, existingModules = []) {
    if (!pack || typeof pack !== "object" || pack.schemaVersion !== 1) return { ok: false, error: "Unsupported pack format. Expected schemaVersion 1." };
    if (!Array.isArray(pack.modules) || pack.modules.length < 1 || pack.modules.length > MAX_MODULES) return { ok: false, error: `A pack must contain 1–${MAX_MODULES} modules.` };
    const existingById = new Map(existingModules.map((module) => [module.id, module]));
    const incomingById = new Map();
    const accepted = [];
    let skipped = 0;
    for (const module of pack.modules) {
      const error = validateModule(module);
      if (error) return { ok: false, error };
      if (incomingById.has(module.id)) return { ok: false, error: `The pack contains duplicate module id ${module.id}.` };
      incomingById.set(module.id, module);
    }
    for (const module of pack.modules) {
      for (const prerequisite of module.prerequisites || []) {
        if (prerequisite === module.id) return { ok: false, error: `Module ${module.id} cannot depend on itself.` };
        if (!existingById.has(prerequisite) && !incomingById.has(prerequisite)) return { ok: false, error: `Module ${module.id} refers to missing prerequisite ${prerequisite}.` };
      }
    }
    const visiting = new Set();
    const visited = new Set();
    function hasCycle(id) {
      if (visiting.has(id)) return true;
      if (visited.has(id)) return false;
      visiting.add(id);
      const module = incomingById.get(id);
      for (const prerequisite of module?.prerequisites || []) {
        if (incomingById.has(prerequisite) && hasCycle(prerequisite)) return true;
      }
      visiting.delete(id);
      visited.add(id);
      return false;
    }
    for (const id of incomingById.keys()) {
      if (hasCycle(id)) return { ok: false, error: "The content pack contains a circular prerequisite chain." };
    }
    for (const module of pack.modules) {
      const existing = existingById.get(module.id);
      if (existing) {
        if (JSON.stringify(existing) === JSON.stringify(module)) { skipped += 1; continue; }
        return { ok: false, error: `Module id ${module.id} already exists with different content. Choose a new id; installed content will not be overwritten.` };
      }
      accepted.push(module);
    }
    return { ok: true, modules: accepted, skipped };
  }

  function readStoredModules() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
      if (!Array.isArray(saved)) return [];
      return saved.filter((module) => !validateModule(module));
    } catch (error) {
      console.warn("CyberQuest could not load imported course packs.", error);
      return [];
    }
  }

  function persistModules(modules) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(modules)); return true; }
    catch (error) { console.error("CyberQuest could not save imported course packs.", error); return false; }
  }

  async function importFile(file, currentModules, callback) {
    try {
      if (!file || file.size > MAX_FILE_BYTES) throw new Error("Choose a JSON file smaller than 2 MB.");
      const pack = JSON.parse(await file.text());
      const result = validatePack(pack, currentModules);
      if (!result.ok) throw new Error(result.error);
      const stored = readStoredModules();
      const nextStored = [...stored, ...result.modules];
      if (!persistModules(nextStored)) throw new Error("Browser storage is unavailable or full. No module was imported.");
      result.modules.forEach((module) => currentModules.push(module));
      callback?.({ ok: true, count: result.modules.length, skipped: result.skipped, firstId: result.modules[0]?.id });
    } catch (error) {
      callback?.({ ok: false, error: error.message || "The course pack could not be read." });
    }
  }

  function exportPack(modules) {
    const pack = { schemaVersion: 1, name: "CyberQuest course pack", createdAt: new Date().toISOString(), modules };
    const blob = new Blob([JSON.stringify(pack, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "cyberquest-course-pack.json";
    link.click();
    URL.revokeObjectURL(url);
  }

  const imported = readStoredModules();
  const initialIds = new Set((window.COURSE_MODULES || []).map((module) => module.id));
  imported.filter((module) => !initialIds.has(module.id)).forEach((module) => window.COURSE_MODULES.push(module));

  window.CyberQuestContentPacks = { validateModule, validatePack, importFile, exportPack, readStoredModules };
})();
