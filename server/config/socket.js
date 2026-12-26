const {Server} = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

let io;

const initSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL || 'http://localhost:3000',
            methods: ['GET', 'POST']
        }
    });

    io.use(async(socket, next) => {
        const token = socket.handshake.auth?.token;
        if(!token){
            return next(new Error('Not Authorized!'));
        }

        try{
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id);

            if(!user){
                return next(new Error('User Not Found!'));
            }

            socket.user = user;
            next();
        }catch(error){
            next(new Error('Invalid or Expired Token!'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`Socket Connected: ${socket.user.name} (${socket.id})`);

        if(socket.user.role === 'admin'){
            socket.join(`admin:${socket.user._id}`);
        }

        socket.on('disconnect', () => {
            console.log(`Socket disconnected: ${socket.user.name} (${socket.id})`);
        });
    });
    return io;
};

const getIO = () => {
  if (!io) {
    throw new Error('Socket.io Has Not Been Initialized!');
  }

  return io;
};

module.exports = { initSocket, getIO };





