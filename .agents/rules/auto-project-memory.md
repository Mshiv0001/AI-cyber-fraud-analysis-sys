---
trigger: always_on
description: Automatically read and maintain PROJECT_MEMORY.md as the living single source of truth for FraudGuard 2.0.
---

# Auto-Maintain Project Memory (`PROJECT_MEMORY.md`)

1. **Read First on Substantial Tasks:** Whenever starting a new feature, refactor, debugging session, architecture discussion, or deployment task in this workspace, read `PROJECT_MEMORY.md` at the project root first so you have full context on what the project should do, what has been done, the current & target architecture, tech stack, and future plans.
2. **Auto-Update After Meaningful Changes:** Whenever you modify code, add/remove dependencies or files, fix bugs, change architecture, run significant tests/audits, or agree on new future plans, **automatically update `PROJECT_MEMORY.md` before finishing your final response**:
   - Update **Last Updated** date at the top.
   - Add a concise entry to **Section 7: Chronological Change Log** describing what changed and which files were affected.
   - Update **Section 2 (What Has Been Done)**, **Section 3 (Tech Stack)**, **Section 4 (Architecture Diagrams)**, or **Section 5 (Future Plans & Roadmap)** if any of those changed.
3. **Keep It Accurate & Concise:** Only record verified facts, file paths, and observed outcomes. Never invent unverified metrics or future commitments not grounded in the session.
