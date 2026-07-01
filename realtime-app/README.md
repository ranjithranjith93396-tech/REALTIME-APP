# Real-Time Communication App

Video calling + screen sharing + whiteboard + file sharing + chat, built with React, Node.js, Socket.io, WebRTC, and MongoDB.

## Structure

```
realtime-app/
├── client/   # React frontend
└── server/   # Node.js + Socket.io backend
```

## Setup

### 1. Backend

```bash
cd server
npm install
cp .env.example .env   # edit values, especially JWT_SECRET and ENCRYPTION_KEY
npm run dev
```

Requires MongoDB running locally (or set `MONGO_URI` to an Atlas connection string).

`ENCRYPTION_KEY` must be a 64-character hex string (32 bytes) — generate one with:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env
npm start
```

Opens on http://localhost:3000, talking to the backend on http://localhost:5000.

### 3. TURN server (needed for calls across different networks)

WebRTC works without TURN on the same local network, but production use requires one. Quick local test option:

```bash
docker run -d --network=host coturn/coturn
```

Set `REACT_APP_TURN_URL`, `REACT_APP_TURN_USERNAME`, `REACT_APP_TURN_CREDENTIAL` in the client `.env` once you have one.

## How it works

1. **Auth**: register/login issues a JWT, stored in `localStorage`, sent on REST calls and the Socket.io handshake.
2. **Rooms**: `POST /api/rooms` generates a room code; share it with others to join.
3. **Signaling**: Socket.io relays WebRTC offers/answers/ICE candidates between peers — media itself flows peer-to-peer, encrypted via DTLS-SRTP automatically.
4. **Screen share**: swaps the outgoing video track for a `getDisplayMedia` track without renegotiating the whole connection.
5. **Whiteboard**: canvas strokes are broadcast over Socket.io and replayed for late joiners from an in-memory history.
6. **Files**: uploaded files are AES-256 encrypted before being written to disk, decrypted only on authorized download.

## Known limitations / next steps

- Mesh WebRTC topology — fine for small groups (~4-6), but doesn't scale further without an SFU (mediasoup/LiveKit/Janus)
- Whiteboard and signaling room state are in-memory on the server — restarting the server clears them; move to Redis for multi-instance deployments
- No reconnect/retry logic for dropped sockets yet
- File storage is local disk — swap for S3/cloud storage for production
