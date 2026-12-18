import express from 'express';
import { createServer } from 'http';
import { WebSocketServer, WebSocket } from 'ws';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = createServer(app);
const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (request, socket, head) => {
  const pathname = new URL(request.url || '/', 'http://localhost').pathname;
  if (pathname === '/ws/meet') {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit('connection', ws, request);
    });
  } else {
    socket.destroy();
  }
});

app.use(express.json());

interface MeetUser {
  id: string;
  name: string;
  avatar: string;
  rollNumber?: string;
  college?: string;
  joinedAt: number;
}

interface MeetRoom {
  id: string;
  status: 'waiting_for_second_user' | 'in_call' | 'ended';
  users: Map<string, { user: MeetUser; ws?: WebSocket }>;
  startedAt?: number;
  messages: Array<{
    id: string;
    sender: string;
    avatar: string;
    text: string;
    time: string;
  }>;
}

const rooms = new Map<string, MeetRoom>();

function getOrCreateRoom(roomId: string): MeetRoom {
  let room = rooms.get(roomId);
  if (!room) {
    room = {
      id: roomId,
      status: 'waiting_for_second_user',
      users: new Map(),
      messages: [],
    };
    rooms.set(roomId, room);
  }
  return room;
}

function broadcastToRoom(roomId: string, message: any, excludeWs?: WebSocket) {
  const room = rooms.get(roomId);
  if (!room) return;
  const raw = JSON.stringify(message);
  for (const { ws } of room.users.values()) {
    if (ws && ws !== excludeWs && ws.readyState === WebSocket.OPEN) {
      ws.send(raw);
    }
  }
}

// REST API for checking room state and verifying login
app.get('/api/meet/:roomId', (req, res) => {
  const { roomId } = req.params;
  const room = rooms.get(roomId);
  if (!room) {
    return res.json({
      exists: false,
      userCount: 0,
      users: [],
      status: 'waiting_for_second_user',
    });
  }

  const userList = Array.from(room.users.values()).map((u) => u.user);
  res.json({
    exists: true,
    userCount: userList.length,
    users: userList,
    status: userList.length >= 2 ? 'in_call' : 'waiting_for_second_user',
    startedAt: room.startedAt,
    messages: room.messages,
  });
});

app.post('/api/meet/:roomId/login', (req, res) => {
  const { roomId } = req.params;
  const { studentId, name, avatar, rollNumber, college } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Student name is required' });
  }

  const room = getOrCreateRoom(roomId);
  const user: MeetUser = {
    id: studentId || `user_${Date.now()}`,
    name,
    avatar: avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200',
    rollNumber,
    college: college || 'Sri Ramakrishna Engineering College (SREC)',
    joinedAt: Date.now(),
  };

  room.users.set(user.id, { user });
  const userList = Array.from(room.users.values()).map((u) => u.user);

  if (userList.length >= 2) {
    room.status = 'in_call';
    if (!room.startedAt) room.startedAt = Date.now();
  } else {
    room.status = 'waiting_for_second_user';
  }

  broadcastToRoom(roomId, {
    type: 'ROOM_UPDATE',
    status: room.status,
    users: userList,
    userCount: userList.length,
    canStartMeet: userList.length >= 2,
    latestUser: user,
  });

  res.json({
    success: true,
    user,
    status: room.status,
    userCount: userList.length,
    canStartMeet: userList.length >= 2,
  });
});

// WebSocket Connection Management
wss.on('connection', (ws: WebSocket) => {
  let currentRoomId: string | null = null;
  let currentUserId: string | null = null;

  ws.on('message', (data: string) => {
    try {
      const msg = JSON.parse(data.toString());

      if (msg.type === 'JOIN_ROOM') {
        const { roomId, user } = msg;
        currentRoomId = roomId;
        currentUserId = user.id;

        const room = getOrCreateRoom(roomId);
        room.users.set(user.id, { user, ws });

        const userList = Array.from(room.users.values()).map((u) => u.user);

        // Meet ONLY begins when TWO users log in!
        if (userList.length >= 2) {
          room.status = 'in_call';
          if (!room.startedAt) room.startedAt = Date.now();
        } else {
          room.status = 'waiting_for_second_user';
        }

        // Notify this user of room state
        ws.send(
          JSON.stringify({
            type: 'ROOM_JOINED',
            status: room.status,
            users: userList,
            userCount: userList.length,
            canStartMeet: userList.length >= 2,
            messages: room.messages,
          })
        );

        // Broadcast to everyone else in the room
        broadcastToRoom(
          roomId,
          {
            type: 'ROOM_UPDATE',
            status: room.status,
            users: userList,
            userCount: userList.length,
            canStartMeet: userList.length >= 2,
            latestUser: user,
          },
          ws
        );
      } else if (msg.type === 'LEAVE_ROOM') {
        if (currentRoomId && currentUserId) {
          const room = rooms.get(currentRoomId);
          if (room) {
            room.users.delete(currentUserId);
            const userList = Array.from(room.users.values()).map((u) => u.user);
            room.status = 'waiting_for_second_user';

            broadcastToRoom(currentRoomId, {
              type: 'ROOM_UPDATE',
              status: room.status,
              users: userList,
              userCount: userList.length,
              canStartMeet: false,
              leftUserId: currentUserId,
            });
          }
        }
      } else if (msg.type === 'CHAT_MESSAGE') {
        if (currentRoomId) {
          const room = rooms.get(currentRoomId);
          if (room && msg.message) {
            room.messages.push(msg.message);
            broadcastToRoom(currentRoomId, {
              type: 'CHAT_MESSAGE',
              message: msg.message,
            });
          }
        }
      } else if (msg.type === 'SIGNAL') {
        // Forward WebRTC signaling (offer, answer, candidate) to peer
        if (currentRoomId) {
          broadcastToRoom(
            currentRoomId,
            {
              type: 'SIGNAL',
              signal: msg.signal,
              senderId: currentUserId,
            },
            ws
          );
        }
      } else if (
        msg.type === 'WHITEBOARD_DRAW' ||
        msg.type === 'WHITEBOARD_CLEAR' ||
        msg.type === 'CODE_SYNC' ||
        msg.type === 'REACTION' ||
        msg.type === 'REMOTE_SPEAKING'
      ) {
        // Forward collaborative interaction to peer
        if (currentRoomId) {
          broadcastToRoom(currentRoomId, msg, ws);
        }
      }
    } catch (e) {
      console.error('WS message handling error:', e);
    }
  });

  ws.on('close', () => {
    if (currentRoomId && currentUserId) {
      const room = rooms.get(currentRoomId);
      if (room) {
        room.users.delete(currentUserId);
        const userList = Array.from(room.users.values()).map((u) => u.user);
        room.status = 'waiting_for_second_user';

        broadcastToRoom(currentRoomId, {
          type: 'ROOM_UPDATE',
          status: room.status,
          users: userList,
          userCount: userList.length,
          canStartMeet: false,
          leftUserId: currentUserId,
        });
      }
    }
  });
});

// Setup Vite middleware in dev or static files in production
const isProduction = process.env.NODE_ENV === 'production';
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

async function startServer() {
  if (!isProduction) {
    // Serve public directory files (sw.js, manifest, icons) with proper headers
    app.use(express.static(path.resolve(__dirname, 'public')));
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(
      express.static(path.resolve(__dirname, 'dist'), {
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.webmanifest')) {
            res.setHeader('Content-Type', 'application/manifest+json; charset=utf-8');
          } else if (filePath.endsWith('sw.js')) {
            res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on port ${PORT} (dev mode: ${!isProduction})`);
  });
}

startServer();
