# Smart Campus · Practice 13 — Team workflow (issues, branch, PR, review)

**Student:** Serik Dias · **ID:** 24B032021

Smart Campus Room Availability Checker (React + Vite). One fictional room (A-101), one fictional booking (10:00–11:00), fixed current time 09:00. No login, database or real personal data.

## Setup and tests

Node.js 20.19 or newer:

```sh
npm ci
npm run lint
npm test
npm run build
npm run dev     # local preview
```

On Windows PowerShell use `npm.cmd` if scripts are blocked.

## Workflow used in this repository

1. Every change starts with an issue (problem, current vs expected behavior, acceptance criteria, owner, labels).
2. Work happens on a feature branch, never directly on `main`.
3. Commits reference the issue (`#1`, `#2`).
4. A pull request links the issues and shows test evidence; a teammate reviews it.
5. Merge only after human approval and passing checks.

## Acceptance criteria

AC1 start time in the future · AC2 duration > 0 and ≤ 120 minutes · AC3 overlap unavailable · AC4 blocked room unavailable · AC5 clear result, bookings unchanged · AC6 understandable feedback for invalid input.

## Contents

- `src/` — validation (`validation.js`), decision (`availability.js`), unchanged rule engine (`booking.js`), UI (`App.jsx`)
- `REPORT.md` — Practice 13 report (added with the review results)
- `docs/` — previous practice report
- `evidence/` — Practice 12 evidence · `evidence13/` — Practice 13 logs and screenshots
