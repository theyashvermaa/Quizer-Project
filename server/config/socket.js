const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const User = require('../models/User');
const Quiz = require('../models/Quiz');
const Attempt = require('../models/Attempt');

let io;

// Tracks active students streaming proctoring video per quiz:
// Map<quizId, Map<socketId, { socketId, studentId, studentName, studentEmail, attemptId }>>
const activeProctors = new Map();

const removeStudentFromProctor = (ioInstance, socket) => {
    const quizId = socket.data?.proctorQuizId;
    if (!quizId) return;

    const quizMap = activeProctors.get(quizId);
    if (quizMap && quizMap.has(socket.id)) {
        quizMap.delete(socket.id);
        if (quizMap.size === 0) {
            activeProctors.delete(quizId);
        }

        ioInstance.to(`proctor:admin:${quizId}`).emit('proctor:student-left', {
            socketId: socket.id,
        });
    }

    socket.data.proctorQuizId = null;
};

const initSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: process.env.CLIENT_URL || 'http://localhost:3000',
            methods: ['GET', 'POST'],
        },
    });

    io.use(async (socket, next) => {
        const token = socket.handshake.auth?.token;
        if (!token) {
            return next(new Error('Not Authorized!'));
        }

        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id);

            if (!user) {
                return next(new Error('User Not Found!'));
            }

            socket.user = user;
            next();
        } catch (error) {
            next(new Error('Invalid or Expired Token!'));
        }
    });

    io.on('connection', (socket) => {
        console.log(`Socket Connected: ${socket.user.name} (${socket.id})`);

        if (socket.user.role === 'admin') {
            socket.join(`admin:${socket.user._id}`);
        }

        // --- WebRTC Proctoring Signaling ---

        // Admin opens Live Proctoring view for a quiz they own
        socket.on('proctor:join-admin', async ({ quizId } = {}) => {
            try {
                if (socket.user.role !== 'admin' || !mongoose.Types.ObjectId.isValid(quizId)) {
                    return;
                }

                const ownsQuiz = await Quiz.exists({
                    _id: quizId,
                    createdBy: socket.user._id,
                });
                if (!ownsQuiz) return;

                socket.join(`proctor:admin:${quizId}`);

                const quizMap = activeProctors.get(quizId);
                const students = quizMap ? Array.from(quizMap.values()) : [];

                socket.emit('proctor:active-students', { quizId, students });
            } catch (error) {
                console.error('proctor:join-admin error:', error);
            }
        });

        socket.on('proctor:leave-admin', ({ quizId } = {}) => {
            if (!quizId) return;
            socket.leave(`proctor:admin:${quizId}`);
        });

        // Student announces camera/mic stream is active for their in-progress attempt
        socket.on('proctor:student-ready', async ({ quizId, attemptId } = {}) => {
            try {
                if (
                    socket.user.role !== 'student' ||
                    !mongoose.Types.ObjectId.isValid(quizId) ||
                    !mongoose.Types.ObjectId.isValid(attemptId)
                ) {
                    return;
                }

                const validAttempt = await Attempt.exists({
                    _id: attemptId,
                    quiz: quizId,
                    student: socket.user._id,
                    status: 'in_progress',
                });
                if (!validAttempt) return;

                // Clean up previous entry if student switched/rejoined
                removeStudentFromProctor(io, socket);

                if (!activeProctors.has(quizId)) {
                    activeProctors.set(quizId, new Map());
                }

                const quizMap = activeProctors.get(quizId);
                const studentIdStr = socket.user._id.toString();

                // Deduplicate: if this student already has a stale socket entry for this quiz, remove it
                for (const [existingSocketId, info] of quizMap.entries()) {
                    if (info.studentId === studentIdStr && existingSocketId !== socket.id) {
                        quizMap.delete(existingSocketId);
                        io.to(`proctor:admin:${quizId}`).emit('proctor:student-left', {
                            socketId: existingSocketId,
                        });
                    }
                }

                const studentInfo = {
                    socketId: socket.id,
                    studentId: studentIdStr,
                    studentName: socket.user.name,
                    studentEmail: socket.user.email,
                    attemptId,
                };

                quizMap.set(socket.id, studentInfo);
                socket.data.proctorQuizId = quizId;

                io.to(`proctor:admin:${quizId}`).emit('proctor:student-joined', {
                    quizId,
                    student: studentInfo,
                });
            } catch (error) {
                console.error('proctor:student-ready error:', error);
            }
        });

        socket.on('proctor:student-leave', () => {
            removeStudentFromProctor(io, socket);
        });

        // Admin sends WebRTC offer to a specific student
        socket.on('proctor:offer', ({ targetSocketId, offer, quizId } = {}) => {
            if (socket.user.role !== 'admin' || !targetSocketId || !offer) return;

            io.to(targetSocketId).emit('proctor:offer', {
                fromSocketId: socket.id,
                offer,
                quizId,
            });
        });

        // Student sends WebRTC answer back to the admin
        socket.on('proctor:answer', ({ targetSocketId, answer } = {}) => {
            if (socket.user.role !== 'student' || !targetSocketId || !answer) return;

            io.to(targetSocketId).emit('proctor:answer', {
                fromSocketId: socket.id,
                answer,
            });
        });

        // Exchange ICE candidates in both directions
        socket.on('proctor:ice-candidate', ({ targetSocketId, candidate } = {}) => {
            if (!targetSocketId || !candidate) return;

            io.to(targetSocketId).emit('proctor:ice-candidate', {
                fromSocketId: socket.id,
                candidate,
            });
        });

        socket.on('disconnect', () => {
            removeStudentFromProctor(io, socket);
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
