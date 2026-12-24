# Content authoring and module packs

## Add content in the source tree

Core curriculum files are data modules loaded before `app.js`:

- `course.js`: original learning paths.
- `academy-curriculum.js`: expanded general cybersecurity paths and glossary.
- `python-curriculum.js`: the Python pathway.

Use original explanations and examples. Do not copy proprietary course text, solutions or challenge content. Keep prerequisites explicit, add topic coverage, and include practice tasks and a checkpoint.

## Importable JSON pack

The importer accepts `schemaVersion: 1`, one to 100 modules and files no larger than 2 MB. Each module needs a unique lowercase-hyphen ID, title, recognized level, overview, prerequisites, coverage, 1–30 lessons, practice, checkpoint question/options/answer/explanation. Each lesson needs a title and body or simple layer. Optional layers are `simple`, `technical`, `professional`, `advanced`.

Example structure:

```json
{
  "schemaVersion": 1,
  "name": "My learning pack",
  "modules": [
    {
      "id": "my-first-module",
      "title": "My first module",
      "level": "BEGINNER",
      "time": "30 min",
      "overview": "Explain the purpose and intended learner.",
      "prerequisites": [],
      "coverage": ["topic one", "topic two"],
      "lessons": [
        {
          "title": "First concept",
          "body": "Begin with a clear explanation.",
          "layers": {
            "simple": "Explain it in plain language.",
            "technical": "Introduce precise terminology and mechanisms.",
            "professional": "Show normal practical use and decision-making.",
            "advanced": "Discuss edge cases, constraints and internals."
          },
          "example": "A worked example.",
          "exercise": "A task the learner can try.",
          "takeaway": "The central point to remember."
        }
      ],
      "practice": "A short practical application.",
      "question": "A checkpoint question?",
      "options": ["Correct answer", "Distractor"],
      "answer": 0,
      "explanation": "Explain why the answer is correct."
    }
  ]
}
```

The importer treats unknown fields as inert data; it does not evaluate them. It rejects duplicate module IDs and invalid required fields. Do not include scripts, binaries, secrets, real personal data or external dependencies. Export a backup before replacing browser data or moving to another device.
