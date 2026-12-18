import http from 'http';
import { Server as SocketIOServer } from 'socket.io';
import jwt from 'jsonwebtoken';
import env from './config/env.js';
import { connectDatabase } from './config/db.js';
import { createApp } from './app.js';
import User from './models/User.js';
import { setSocketServer } from './services/notificationService.js';
import { startEscalationScheduler } from './jobs/escalationJob.js';

async function bootstrap() {
  await connectDatabase();
  console.log('[DB] Connected to MongoDB');

  const app = createApp();
  const server = http.createServer(app);

  const io = new SocketIOServer(server, {
    cors: {
      origin: env.clientOrigin.split(',').map((o) => o.trim()),
      credentials: true
    }
  });

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next();
      const payload = jwt.verify(token, env.jwtSecret);
      const user = await User.findById(payload.sub).select('_id role jurisdiction').lean();
      if (user) socket.user = user;
      next();
    } catch {
      next();
    }
  });

  io.on('connection', (socket) => {
    if (socket.user) {
      socket.join(`user:${String(socket.user._id)}`);
      if (socket.user.jurisdiction?.district) {
        socket.join(`district:${String(socket.user.jurisdiction.district)}`);
      }
      if (socket.user.jurisdiction?.localAuthority) {
        socket.join(`authority:${String(socket.user.jurisdiction.localAuthority)}`);
      }
    }
  });

  setSocketServer(io);
  startEscalationScheduler();

  server.listen(env.port, () => {
    console.log(`[JanSamasya] API + Socket.IO server listening on port ${env.port}`);
  });
}

bootstrap().catch((err) => {
  console.error('[Bootstrap Error]', err);
  process.exit(1);
});
