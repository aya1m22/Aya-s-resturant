Live Walkthrough — Scheduling & Prep

Goal: Live, guided walkthrough of the project in VS Code (share screen). I'll lead you step-by-step through the backend and frontend, run tests, demonstrate admin flows (create Pallet, filter orders, export CSV), and answer questions.

Duration: 45–60 minutes (recommended)

What I need from you before we schedule:
- Your timezone (e.g., Europe/Cairo, Asia/Riyadh, America/New_York) or UTC offset.
- Up to 3 time slots (date + start time) you're available in the next 3 days.
- Whether you'll share audio, or prefer text chat and screen sharing only.

Suggested slots (pick one or provide alternatives) — times shown in UTC:
- Option A: Tomorrow at 09:00 UTC (60 minutes)
- Option B: Tomorrow at 15:00 UTC (60 minutes)
- Option C: Day after tomorrow at 10:00 UTC (60 minutes)

How we'll connect:
- You'll share your VS Code window (or paste terminal output) and invite me to guide; I will provide step-by-step commands and watch outputs. I cannot join video calls, so we'll use the VS Code shared environment or you can narrate.

Prep checklist for you (before session):
- Ensure your dev venv is activated: `venv\\Scripts\\activate` (Windows)
- Run migrations and seed data: `python manage.py migrate` and `python manage.py seed_data`
- Have the admin credentials ready: `aya345mansour@gmail.com` / `12qw34er56ty`
- If you want real emails during the demo, set SMTP env vars (we can demo console backend otherwise).

During the session I'll cover:
- Project structure and key files
- Running tests and interpreting results
- Admin: create Pallet, filter orders, export CSV
- How `Order` notifications work and how to enable SMTP
- Q&A and quick edits you request live

Reply with your timezone and preferred slot (A/B/C or provide alternatives).