const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const { PORT } = require('./src/config/env');

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Make io accessible to our router
app.set('io', io);

// Socket.io connection handling
io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    // Join a room based on order ID
    socket.on('join-order', (orderId) => {
        socket.join(`order-${orderId}`);
        console.log(`Socket ${socket.id} joined order-${orderId}`);
    });

    // Handle location updates from delivery boy
    socket.on('delivery-location', (data) => {
        const { orderId, lat, lng } = data;
        // console.log(`Location update for order ${orderId}: [${lat}, ${lng}]`);
        
        // Broadcast to the specific order room
        io.to(`order-${orderId}`).emit('location-updated', {
            orderId,
            lat,
            lng
        });
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`--- Heartbeat: ${new Date().toISOString()} ---`);
});
