import express from 'express';
import { createServer as createHttpServer } from 'http';
import { Server as SocketIOServer } from 'socket.io';
import { createServer as createViteServer } from 'vite';
import path from 'path';

async function startServer() {
  const app = express();
  const PORT = 3000;
  
  const httpServer = createHttpServer(app);
  const io = new SocketIOServer(httpServer, {
    cors: { origin: '*' }
  });

  // Example store in-memory map
  const activeUsers = new Set();
  
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);
    activeUsers.add(socket.id);
    
    // Client joins a specific room
    socket.on('join_fundraiser', (fundraiserId) => {
      socket.join(`fundraiser_${fundraiserId}`);
      console.log(`Socket ${socket.id} joined room fundraiser_${fundraiserId}`);
    });

    socket.on('leave_fundraiser', (fundraiserId) => {
      socket.leave(`fundraiser_${fundraiserId}`);
      console.log(`Socket ${socket.id} left room fundraiser_${fundraiserId}`);
    });
    
    socket.on('new_contribution', (data) => {
      // data: { fundraiserId, contribution }
      console.log('new_contribution', data);
      io.to(`fundraiser_${data.fundraiserId}`).emit('new_contribution', data.contribution);
    });
    
    socket.on('fundraiser_updated', (data) => {
      // data: { fundraiserId, currentAmount }
      console.log('fundraiser_updated', data);
      io.to(`fundraiser_${data.fundraiserId}`).emit('fundraiser_updated', data);
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
      activeUsers.delete(socket.id);
    });
  });

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', using: 'express+socket.io' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Note: this part relies on the current working directory.
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
