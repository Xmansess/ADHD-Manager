# ADHD Manager

A Vite + React productivity companion that blends task management, focus tooling, budgeting, and habit tracking. The app stores data locally and periodically syncs it to a Telegram backup so you can restore progress across sessions.

## Features
- **Task board with WIP limits:** Kanban-style columns with drag-and-drop, custom statuses, and safeguards against too many items in progress.
- **Pomodoro focus tools:** Full-screen focus mode, per-task timers, and a mini timer that continues while you browse the board.
- **AI subtask suggestions:** Break down a task into actionable subtasks using the Gemini API.
- **Budget and spending dashboard:** Track income/expenses, monitor category spending, and adjust budget settings.
- **Habit tracker:** Create daily habits and mark completions with a quick calendar view.
- **Telegram backups:** Download the latest backup on load and auto-upload changes every five minutes to keep tasks, budgets, and habits in sync.
- **Themes and settings:** Light/neutral/dark themes with a settings modal for personalization.

## Prerequisites
- Node.js 18+ (for Vite + React and modern tooling)
- Gemini API key

## Quick start
1. Install dependencies:
   ```bash
   npm install
   ```
2. Create `.env.local` in the project root and provide your Gemini key:
   ```bash
   GEMINI_API_KEY=your_api_key_here
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Open the URL printed in the terminal (default: `http://localhost:3000`).

## Building for production
Generate an optimized build that can be served by any static host:
```bash
npm run build
```
To preview the built assets locally:
```bash
npm run preview
```

## Project structure
- `App.tsx` – Root component orchestrating tasks, timers, budget/habit views, and Telegram sync.
- `components/` – UI modules for the task board, focus mode, budget dashboards, habit tracker, timers, and settings.
- `contexts/ThemeContext.tsx` – Theme provider and persistence.
- `services/` – Integration helpers for Telegram backups and Gemini subtask generation.
- `types.ts` – Shared TypeScript types for tasks, timers, budgets, and habits.

## Data & sync notes
- Core data (tasks, statuses, budgets, transactions, habits, theme) is persisted in `localStorage` for offline use.
- The app attempts to download the latest Telegram backup on startup and uploads changes every five minutes when data differs from the last synced snapshot.

## Environment variables
The following variable is read from `.env.local` and injected by Vite:
- `GEMINI_API_KEY` – Required for AI subtask generation via Gemini.

## Scripts
- `npm run dev` – Start the dev server.
- `npm run build` – Create a production bundle.
- `npm run preview` – Preview the production build locally.

## License
This project currently has no explicit license. If you plan to deploy or reuse it, add the appropriate license file first.
