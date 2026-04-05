# LM Studio UI (Frontend + Backend)

Full-stack local AI chat app with:
- A FastAPI backend that proxies requests to LM Studio
- A React + Vite frontend chat interface

This project lets you run a local chat experience in the browser while your model runs in LM Studio.

## Application Preview

![LM Studio UI Screenshot](my_ai_app/images/Screenshot%202026-04-05%20152301.png)

## What This Project Includes

### Frontend (React + TypeScript + Vite)
- Multi-conversation sidebar with create/select/delete chat actions
- Chat composer with Enter to send and Shift+Enter for newline
- Request settings panel:
  - Model name
  - Temperature slider
  - System prompt
- Live status badges for:
  - Backend server availability
  - LM Studio connection
- Responsive layout for desktop and mobile

### Backend (FastAPI)
- `POST /chat` endpoint to forward messages to LM Studio chat completions
- `GET /status` endpoint used by frontend health polling
- `GET /` and `GET /health` basic health endpoints
- Error handling for timeout, upstream errors, and unavailable LM Studio
- CORS configured for local Vite dev and preview ports

## Tech Stack

### Frontend
- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- Axios

### Backend
- Python 3.10+
- FastAPI
- Uvicorn
- HTTPX
- Pydantic

## Project Structure

```text
LM_studio_UI/
  backend/
    main.py
    requirements.txt
    app/
      main.py
      models/
        chat.py
      routes/
        chat.py
      services/
        lm_studio.py
  my_ai_app/
    package.json
    src/
      App.tsx
      components/
      services/
      types/
      utils/
```

## How It Works

1. User writes a message in frontend.
2. Frontend sends request to backend `POST /chat`.
3. Backend optionally injects `system_prompt` as a system message when needed.
4. Backend forwards payload to LM Studio API (`/v1/chat/completions`).
5. Backend returns normalized response with `success`, `message`, and `model`.
6. Frontend appends assistant reply to the active conversation.

## Prerequisites

- Node.js 18+ (recommended 20+)
- npm
- Python 3.10+
- LM Studio running locally with a loaded model and local server enabled

## Configuration

### Backend environment variables

Backend reads these values from OS environment variables before startup:

- `LM_STUDIO_URL` (default: `http://localhost:1234/v1/chat/completions`)
- `LM_STUDIO_MODEL` (default: `local-model`)
- `LM_STUDIO_TIMEOUT_SECONDS` (default: `45`)

### Backend environment setup (Windows PowerShell)

From repository root:

```powershell
cd backend
Scripts\Activate.ps1
```

Set backend environment variables in the same terminal session:

```powershell
$env:LM_STUDIO_URL = "http://localhost:1234/v1/chat/completions"
$env:LM_STUDIO_MODEL = "local-model"
$env:LM_STUDIO_TIMEOUT_SECONDS = "45"
```

If you skip these, backend still runs using the defaults shown above.

### Frontend environment variables

Create `my_ai_app/.env` if you need a custom backend URL:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000
```

If not set, frontend defaults to `http://127.0.0.1:8000`.

## Local Setup

### 1) Install frontend dependencies

From repository root:

```powershell
cd my_ai_app
npm install
```

### 2) Install backend dependencies

From repository root:

```powershell
cd backend
Scripts\Activate.ps1
Scripts\python.exe -m pip install -r requirements.txt
```

### 3) Start backend server

From `backend` folder:

```powershell
Scripts\python.exe -m uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

Backend will be available at:
- `http://127.0.0.1:8000`
- Swagger docs: `http://127.0.0.1:8000/docs`

### 4) Start frontend app

From `my_ai_app` folder:

```powershell
npm run dev
```

Frontend will be available at Vite URL (normally `http://127.0.0.1:5173`).

## API Reference

### GET /status

Returns backend status and LM Studio connectivity.

Response:

```json
{
  "server_running": true,
  "lm_studio_connected": true
}
```

### POST /chat

Request body:

```json
{
  "messages": [
    { "role": "user", "content": "Hello" }
  ],
  "model": "local-model",
  "temperature": 0.7,
  "system_prompt": "You are a helpful assistant."
}
```

Success response:

```json
{
  "success": true,
  "message": "Hi! How can I help you?",
  "model": "your-model-name"
}
```

Error response:

```json
{
  "success": false,
  "error": "LM Studio is unavailable"
}
```

## Notes and Current Behavior

- Conversations are stored in frontend memory (not persisted to database/localStorage).
- Status checks run every 10 seconds from frontend.
- Backend CORS currently allows local frontend origins:
  - `http://localhost:5173`
  - `http://127.0.0.1:5173`
  - `http://localhost:4173`
  - `http://127.0.0.1:4173`

## Troubleshooting

### Frontend shows backend offline
- Confirm backend is running on port `8000`.
- Confirm frontend `VITE_API_BASE_URL` points to the same backend host/port.

### LM Studio shows offline
- Open LM Studio and start local server.
- Confirm backend can reach `LM_STUDIO_URL`.
- Check model is loaded in LM Studio.

### Backend import errors
- Run backend command from `backend` directory.
- Ensure dependencies were installed with `requirements.txt`.

## Development Commands

### Frontend
- `npm run dev` - start dev server
- `npm run build` - type-check + build
- `npm run preview` - preview production build
- `npm run lint` - run ESLint

### Backend
- `Scripts\python.exe -m uvicorn main:app --reload` - run API locally

## Future Improvements

- Persist conversations (localStorage or DB)
- Streaming responses from LM Studio
- Auth/user profiles
- Unit and integration tests for frontend and backend
