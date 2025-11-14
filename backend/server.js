import { createServer } from 'node:http';
import express from 'express';
import { Server } from 'socket.io';

const app = express();
const server = createServer(app);
const io = new Server(server, {
    cors: {
        origin: '*',
    },
});

const connectedSockets = new Map();

function ensureMessage(socket, rawMessage) {
    let baseMessage;

    if (typeof rawMessage === 'object' && rawMessage !== null) {
        baseMessage = { ...rawMessage };
    } else if (rawMessage !== undefined && rawMessage !== null) {
        baseMessage = { text: String(rawMessage) };
    } else {
        baseMessage = { text: '' };
    }

    if (!baseMessage.id) {
        baseMessage.id = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }

    if (!baseMessage.ts) {
        baseMessage.ts = Date.now();
    }

    baseMessage.text = baseMessage.text !== undefined ? String(baseMessage.text) : '';
    baseMessage.fromSocket = socket.id;

    return baseMessage;
}

io.on('connection', (socket) => {
    console.log('a user connected', socket.id);
    connectedSockets.set(socket.id, { ts: Date.now() });

    io.emit('userOnline', { socketId: socket.id, ts: Date.now() });

    const othersOnline = Array.from(connectedSockets.keys()).filter((id) => id !== socket.id);
    if (othersOnline.length) {
        socket.emit('presenceSnapshot', { online: othersOnline });
    }

    socket.on('joinRoom', (userName) => {
        socket.data.userName = userName;
        console.log(`${userName || 'anonymous'} joined via ${socket.id}`);
    });

    socket.on('chatMessage', (toSocket, rawMsg) => {
        if (!toSocket) {
            return;
        }

        const message = ensureMessage(socket, rawMsg);
        io.to(toSocket).emit('chatMessage', message);
    });

    socket.on('chatMessageReceived', ({ messageId, to } = {}) => {
        if (!messageId || !to) {
            return;
        }

        io.to(to).emit('messageDelivered', {
            messageId,
            by: socket.id,
            ts: Date.now(),
        });
    });

    socket.on('messageSeen', ({ messageId, to } = {}) => {
        if (!messageId || !to) {
            return;
        }

        io.to(to).emit('messageSeen', {
            messageId,
            by: socket.id,
            ts: Date.now(),
        });
    });

    socket.on('typing', ({ to, from } = {}) => {
        if (!to) {
            return;
        }

        io.to(to).emit('typing', {
            from: from || socket.id,
        });
    });

    socket.on('stopTyping', ({ to, from } = {}) => {
        if (!to) {
            return;
        }

        io.to(to).emit('stopTyping', {
            from: from || socket.id,
        });
    });

    socket.on('disconnect', () => {
        console.log('a user disconnected', socket.id);
        connectedSockets.delete(socket.id);
        io.emit('userOffline', { socketId: socket.id, ts: Date.now() });
    });
});

app.get('/', (req, res) => {
    res.send('<h1>Hello world</h1>');
});

server.listen(4600, () => {
    console.log('server running at http://localhost:4600');
});