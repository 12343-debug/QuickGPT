# DevMate (QuickGPT)

**DevMate** is a full-stack MERN AI chat app for developers and students — ChatGPT-style UI with streaming answers, multi-language coding solutions, voice & file input, web search, and a multi-department campus knowledge base.

> Repo: [github.com/12343-debug/QuickGPT](https://github.com/12343-debug/QuickGPT)

## Live demo

| App | URL |
| --- | --- |
| **Frontend** | [https://quick-gpt-woad.vercel.app](https://quick-gpt-woad.vercel.app) |
| **API** | [https://server-psi-seven-f58bp2te5l.vercel.app](https://server-psi-seven-f58bp2te5l.vercel.app) |
| **API health** | [https://server-psi-seven-f58bp2te5l.vercel.app/api/health](https://server-psi-seven-f58bp2te5l.vercel.app/api/health) |

---

## Screenshots

### Home / composer
![DevMate home chat](docs/screenshots/01-home-chat.png)

### Desktop layout with sidebar
![DevMate sidebar desktop](docs/screenshots/02-sidebar-desktop.png)

### Dark mode
![DevMate dark mode](docs/screenshots/04-dark-mode.png)

### Sample chat reply
![DevMate chat reply](docs/screenshots/05-chat-reply.png)

---

## Tech stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite, Tailwind CSS 4, React Router, Axios, React Markdown, PrismJS (syntax highlight), react-hot-toast |
| **Backend** | Node.js, Express 5, MongoDB + Mongoose, JWT auth, bcrypt |
| **AI** | Google Gemini (OpenAI-compatible API), streaming SSE, model fallbacks + timeouts |
| **Extras** | Web Speech API (voice), pdf-parse (PDFs), DuckDuckGo / Serper web search, Pollinations / ImageKit (images) |
| **Knowledge** | Local multi-department RAG catalog (DSA, OOPs, DBMS, OS, CN, Web, System Design, Aptitude, and more) |

---

## Features

- **AI chat** with token streaming (fast first paint)
- **Coding / DSA answers** in **Python + C++ + Java** (three languages every coding problem)
- **Multi-department knowledge** grounding (64+ topics across 20+ departments)
- **ChatGPT-like UI** — white message layout, Syne branding, teal DevMate theme
- **Sidebar** — New Chat, search, Recents, Pinned, resizable panel
- **Dark / light mode**
- **Voice input** (mic) and optional speech playback
- **Attachments** — images & files (PDF text extraction) for multimodal context
- **Web search toggle** for fresh factual answers (skipped on pure coding asks)
- **Image mode** for AI image generation
- **Auth** — register / login with JWT
- **Community images** gallery route
- Reliable AI client: working model defaults, timeouts, and automatic fallbacks (no infinite loading)

---

## Project structure

```text
QuickGPT/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # ChatBox, Sidebar, BrandLogo, Message, …
│   │   ├── pages/          # Login, Community, Loading, …
│   │   └── context/        # AppContext (auth, chats, theme)
│   └── .env.example
├── server/                 # Express API
│   ├── controllers/
│   ├── knowledge/          # Trained topic catalog + retrieval
│   ├── models/
│   ├── routes/
│   ├── utils/              # aiClient, webSearch, attachments
│   └── .env.example
├── docs/screenshots/       # README screenshots
└── README.md
```

---

## Getting started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- A free [Google AI Studio](https://aistudio.google.com/apikey) Gemini API key

### 1. Clone

```bash
git clone https://github.com/12343-debug/QuickGPT.git
cd QuickGPT
```

### 2. Server

```bash
cd server
cp .env.example .env
# Edit .env — set JWT_SECRET, MONGODB_URI, GEMINI_API_KEY
npm install
npm start
```

Server runs at `http://localhost:3000`.

### 3. Client

```bash
cd client
cp .env.example .env
# VITE_SERVER_URL=http://localhost:3000
npm install
npm run dev
```

App runs at `http://localhost:5173`.

---

## Environment variables

**`server/.env`**

| Variable | Purpose |
| --- | --- |
| `JWT_SECRET` | Auth token signing |
| `MONGODB_URI` | Mongo connection string |
| `GEMINI_API_KEY` | Gemini API key (required for chat) |
| `AI_MODEL` | Default `gemini-flash-lite-latest` |
| `SERPER_API_KEY` | Optional paid search; DuckDuckGo used otherwise |
| `CLIENT_URL` | Frontend origin |
| `PORT` | Backend port (default `3000`) |

**`client/.env`**

| Variable | Purpose |
| --- | --- |
| `VITE_SERVER_URL` | Backend base URL |

> Never commit real `.env` files. Use the provided `.env.example` templates.

---

## API overview

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/api/user/register` | Create account |
| `POST` | `/api/user/login` | Login |
| `GET` | `/api/user/data` | Current user |
| `POST` | `/api/chat/create` | New chat |
| `GET` | `/api/chat/get` | List chats |
| `POST` | `/api/message/text` | Text chat (supports `stream: true`) |
| `POST` | `/api/message/image` | Image generation |

---

## Knowledge departments

On each prompt, DevMate retrieves matching notes from departments including:

DSA · OOPs · DBMS · OS · CN · System Design · Web · Python / Java / C++ / JavaScript · SE · Security · Cloud · AI/ML · Aptitude · Interview · Math · ECE / EEE / Mechanical / Civil · Career

---



## Author

Built and customized as **DevMate** on top of the QuickGPT MERN starter — pushed to [12343-debug/QuickGPT](https://github.com/12343-debug/QuickGPT).
