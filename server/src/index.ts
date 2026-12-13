import http from 'node:http';
import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import { Server } from 'socket.io';
import { registerSocketHandlers } from './socketHandlers.js';
import { StatsStore } from './statsStore.js';

dotenv.config();

export interface AppServerInstance {
  app: express.Express;
  httpServer: http.Server;
  io: Server;
  statsStore: StatsStore;
}

export function createAppServer(): AppServerInstance {
  const app = express();
  const rawOrigins = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  const allowedOrigins = rawOrigins
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes('*') || allowedOrigins.includes(origin)) {
          callback(null, true);
        } else {
          callback(null, false);
        }
      },
      credentials: true,
    }),
  );
  app.use(express.json());

  const httpServer = http.createServer(app);
  const io = new Server(httpServer, {
    cors: {
      origin: allowedOrigins.includes('*') ? '*' : allowedOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  const statsStore = new StatsStore();
  void statsStore.init();

  const roomManager = registerSocketHandlers(io, statsStore);

  app.get('/health', (_req, res) => {
    res.json({
      status: 'ok',
      service: 'kallanum-police-um-server',
      activeRooms: roomManager.getActiveRoomCount(),
      timestamp: new Date().toISOString(),
    });
  });

  app.get('/api/stats', (_req, res) => {
    res.json(statsStore.getStats());
  });

  return { app, httpServer, io, statsStore };
}

// Start server only when executed directly as entry point
const isMain =
  typeof process !== 'undefined' &&
  process.argv[1] &&
  import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop() || '');

if (isMain) {
  const port = Number(process.env.PORT || 3001);
  const { httpServer } = createAppServer();
  httpServer.listen(port, () => {
    console.log(`Kallanum Police-um server listening on http://localhost:${port}`);
  });
}
