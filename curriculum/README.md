# Curriculum authoring workspace

The production curriculum displayed by the current application is stored in `../professional-academy-data.js`. The data file and `../professional-academy.js` define the current lesson content, ordering, navigation and progress rules.

This directory is a Markdown authoring workspace for future detailed lesson development. The current files under `penetration-testing/` are supplementary draft lessons; they are not automatically loaded into the browser application. Do not describe this folder as the complete or deployed curriculum.

## Current application structure

The app has two job-role paths:

1. Penetration Testing.
2. SOC Analyst.

Both paths begin with the same eight foundation modules. The foundations are included in each career path and recognised as completed in both. There is no separate Core Operator career and no mandatory Purple-Team capstone in the current UI.

The published data currently contains 58 unique modules and 116 lesson sections. Penetration Testing has 47 ordered module positions and SOC Analyst has 19; eight modules are shared between them. The Penetration Testing path includes a ten-module wireless specialisation backed by the controlled hardware range in `../labs/wireless/README.md`.

## Content-quality expectations

When extending the live application curriculum, update `../professional-academy-data.js` and preserve the current module/section data model. Every module must contain two lesson sections. Each lesson section should provide:

- A correct beginner-facing concept explanation and a technically accurate deeper explanation.
- A concrete workflow that the UI can render.
- Real commands where relevant, with an explicit environment, purpose, option/argument explanation, expected result and safety boundary.
- Practical work, defensive/operational context and a knowledge check with an explanation.
- Module-level checkpoint and evidence-deliverable text.

The browser displays and explains commands; the learner executes them in the named environment. Do not claim that a command ran or invent host-specific output. For version-specific tool options, verify current official documentation and test on the supported Kali/Ubuntu environment.

## About docs/lesson-schema.json

`../docs/lesson-schema.json` is a richer structured authoring proposal for future imported lessons. It is not the schema of the current `professional-academy-data.js` object and must not be used to claim that existing production records have been validated against it. Any future importer must explicitly map fields, validate the result and add regression tests before the format is treated as production.

## Research baseline

Primary references are recorded in `../docs/PRIMARY_REFERENCES.md`. Prefer standards, official vendor manuals and tool-maintainer documentation. Review version-specific options before publishing commands. Never invent output or treat tool presence as proof that a service is configured or running.
