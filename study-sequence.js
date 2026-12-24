/* Shared ordering and access rules for the guided course routes. */
(function (global) {
  "use strict";

  function buildDependencySequence(requestedIds, modules) {
    const moduleById = new Map(modules.map((module) => [module.id, module]));
    const sequence = [];
    const included = new Set();
    const visiting = new Set();

    function addWithPrerequisites(id) {
      if (included.has(id)) return;
      if (visiting.has(id)) throw new Error(`Course prerequisite cycle detected at ${id}.`);
      const module = moduleById.get(id);
      if (!module) throw new Error(`Course sequence references missing module ${id}.`);
      visiting.add(id);
      for (const prerequisite of module.prerequisites || []) addWithPrerequisites(prerequisite);
      visiting.delete(id);
      included.add(id);
      sequence.push(id);
    }

    for (const id of requestedIds) addWithPrerequisites(id);
    return sequence;
  }

  function firstIncomplete(sequence, completedIds) {
    return sequence.find((id) => !completedIds.includes(id)) || null;
  }

  function canOpen(sequence, moduleId, completedIds, modules = []) {
    if (!sequence.includes(moduleId)) return false;
    if (completedIds.includes(moduleId)) return true;
    if (firstIncomplete(sequence, completedIds) !== moduleId) return false;
    const module = modules.find((entry) => entry.id === moduleId);
    return Boolean(module) && (module.prerequisites || []).every((id) => completedIds.includes(id));
  }

  global.CyberQuestStudySequence = Object.freeze({
    buildDependencySequence,
    firstIncomplete,
    canOpen
  });
})(window);
