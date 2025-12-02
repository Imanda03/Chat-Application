ipconfig | findstr IPv4

# Real-Time Chat Application

This repository contains a simple real-time multi-user chat application built with React (Vite + TypeScript) for the frontend and Node.js + Socket.IO for the backend. It demonstrates presence, message broadcasting, typing indicators, message history, and in-app profile updates (edit username).

## Architecture (quick)

- Frontend: React + TypeScript (Vite)
- Backend: Node.js + Express + Socket.IO
- Real-time transport: Socket.IO (ws under the hood)
- Ports used in this project (defaults):
  - Backend: `http://localhost:5050`
  - Frontend (Vite): `http://localhost:5173`

## Key features

- Real-time messages broadcast to all connected clients
- Message history (server keeps last 100 messages)
- Presence: online users list, join/leave events
- Typing indicators
- Edit username (updates server and broadcasts to everyone)

## Prerequisites

- Node.js >= 18
- npm >= 9

## Quick Setup

1. Backend

```powershell
cd Backend
npm install
npm run dev
```

The backend listens on port `5050` by default. Health and API endpoints:

- `GET http://localhost:5050/health` — server status
- `GET http://localhost:5050/api/messages` — recent messages
- `GET http://localhost:5050/api/users` — current online users

2. Frontend

Open a new terminal at the project root and run:

```powershell
npm install
npm run dev
```

Open the Vite dev server (usually `http://localhost:5173`) in multiple tabs/windows to simulate multiple users.

If you need external devices to connect, update `vite.config.ts` server host to `0.0.0.0`.

## How it works (events)

The project uses Socket.IO event names consistently between client and server:

- Client -> Server

  - `user:register` — register a new user after connecting
  - `message:send` — send a chat message
  - `typing:start` / `typing:stop` — typing indicator
  - `user:update` — update profile (e.g. change username)

- Server -> Client
  - `user:registered` — ack after registration
  - `messages:history` — initial message history (array)
  - `message:received` — broadcasted messages
  - `message:delivered` — delivery ack to sender
  - `users:list` — full online users list
  - `user:joined` / `user:left` — presence updates
  - `user:updated` — profile updates propagated
  - `typing:user` — typing indicator updates

When a new client connects and emits `user:register`, the server stores the user in memory and emits `messages:history` and `users:list`. When a message is received on `message:send`, the server appends it to `messageHistory` (keeps last 100) and emits `message:received` to all clients.

## Editing your name

- Click the edit icon near the header username to change your display name.
- On save, the client emits `user:update` and the server broadcasts the updated user via `user:updated` and `users:list`.

## Message history

- The server stores the last 100 messages in memory and sends them to any new client via `messages:history` when they register. The frontend displays the message history in the main chat area, and the User List sidebar shows the most recent 10 messages.

## Typing indicators

- When a user types, the client emits `typing:start`; when they stop, it emits `typing:stop`.
- The server broadcasts `typing:user` to other clients and also removes stale typing indicators on a short interval.

## Troubleshooting

- If the frontend does not receive messages, ensure the backend is running on `http://localhost:5050` and CORS is allowed for the frontend origin.
- If you see connection errors, check console logs in both frontend and backend.

## Notes & Next steps

- This project is a demonstration and uses in-memory storage for users/messages. For production, persist users/messages in a database and add authentication.
- Consider adding reconnection logic and more robust delivery receipts for production usage.

---

If you'd like, I can also add a short 'Development' section explaining how to run the server in Docker, or add tests for the socket behavior.
