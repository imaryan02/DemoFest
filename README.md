# 🎓 DemoFest — College Fest Events Page

A modern, responsive single-page application built with **Vite + React + TypeScript** that fetches and displays college fest event data live from a public Google Sheet.

---

## ✨ Features

- 📋 **Live data** — fetches events from Google Sheets via the gviz JSON endpoint
- 🔍 **Search** — filter events by name in real-time
- ↻ **Refresh** — re-fetch latest data with one click
- 📅 **Auto-sorted** — events sorted by date (ascending)
- ⚡ **Fast** — Vite HMR, zero build-time lag
- 💡 **Light theme** — professional college fest UI (navy + gold palette)
- 🛡️ **Type-safe** — full TypeScript with `EventItem` type
- 🔒 **Env-secured** — Sheet ID stored in `.env`, never committed

---

## 🗂️ Project Structure

```
demofest/
├── src/
│   ├── types/
│   │   └── event.ts          # EventItem TypeScript type
│   ├── lib/
│   │   └── sheet.ts          # Google Sheets gviz fetch + parse logic
│   ├── pages/
│   │   └── EventsPage.tsx    # Main page component
│   ├── styles/
│   │   └── events.css        # Light theme CSS
│   ├── App.tsx               # Root component
│   └── main.tsx              # Vite entry point
├── .env                      # 🔒 Local secrets (not committed)
├── .env.example              # Template for env setup
└── vite.config.ts
```

---

## 🚀 Getting Started

### 1. Clone the repo

```bash
git clone https://github.com/imaryan02/DemoFest.git
cd DemoFest
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Copy `.env.example` to `.env` and fill in your Google Sheet details:

```bash
cp .env.example .env
```

```env
VITE_SHEET_ID=your_google_sheet_id_here
VITE_SHEET_GID=0
```

> The Sheet must be publicly accessible (Anyone with the link → Viewer).

### 4. Run the dev server

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📊 Google Sheet Format

The app expects the following **column order** (Row 1 = headers, automatically skipped):

| Column | Field       | Example              |
|--------|-------------|----------------------|
| A      | id          | 1                    |
| B      | name        | Medical Quiz         |
| C      | description | Basic knowledge quiz |
| D      | date        | 2026-02-10           |
| E      | time        | 10:00 AM             |
| F      | venue       | Auditorium Hall      |

> **Sheet URL:** [View Sheet](https://docs.google.com/spreadsheets/d/1PE9CN6AwQxRYLyPfdjBW74wvpsdeNfmuIWkWTYLb4mA/edit?usp=sharing)

---

## 🛠️ Tech Stack

| Tool | Purpose |
|------|---------|
| [Vite](https://vitejs.dev/) | Build tool & dev server |
| [React 19](https://react.dev/) | UI library |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |
| [Google Sheets gviz API](https://developers.google.com/chart/interactive/docs/querylanguage) | Data source (no backend needed) |
| Vanilla CSS | Styling (Inter + Playfair Display) |

---

## 📦 Build for Production

```bash
npm run build
```

Output will be in the `dist/` folder, ready to deploy on Vercel, Netlify, or GitHub Pages.

---

## 📄 License

MIT © [Aryan Gupta](https://github.com/imaryan02)
