# Cambridge IELTS Practice Tracker

A responsive Web App for recording Cambridge IELTS Listening and Reading practice, with automatic wrong-question type matching, SQLite persistence, trend charts, and CSV/PDF export.

## Tech Stack

- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + TypeScript
- Database: SQLite
- Charts: ECharts
- API client: Axios

## Project Structure

```text
test/
  client/                 React frontend
  server/                 Express backend
  database/
    init.sql              SQLite schema
  package.json            workspace scripts
  README.md
```

## Install

```bash
npm install
npm run install:all
```

## Run In Development

```bash
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:4000/api

## Useful Commands

npm run build
npm run start --prefix server
```

## Features

- Browse C1-C20 as Cambridge books, each with Test 1-Test 4.
- Open a specific Listening or Reading test first, then record a full test by default or switch to a single Part.
- Listening supports Part 1-Part 4; Reading supports Part 1-Part 3.
- Select multiple wrong question numbers and automatically match them to the built-in question type library.
- View Listening and Reading statistics separately.
- Track accuracy trend, estimated IELTS band score trend, and question-type accuracy.
- Export CSV or PDF reports.
- Edit existing records from the history page.
- Set an exam date on first visit and view the countdown in the header.

## Notes

Question types are recorded per practice session. When opening a Cambridge test, mark the 40 question types first, then select wrong question numbers. Statistics are calculated from those saved records.
