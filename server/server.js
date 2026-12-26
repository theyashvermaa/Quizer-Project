const express = require('express');
const dotenv  = require('dotenv');
const cors    = require('cors');
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const groupRoutes = require("./routes/groupRoutes");
const quizRoutes = require("./routes/quizRoutes");
const attemptRoutes = require("./routes/attemptRoutes");
const http = require('http');
const { initSocket} = require('./config/socket');

dotenv.config();

// SERVER
const app = express();

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/groups', groupRoutes);
app.use('/api/quizzes', quizRoutes);
app.use('/api/attempts', attemptRoutes);

app.get('/api/health', (req, res) =>{
    res.status(200).json({
        success: true,
        message: "Server is Running...",
        database: "Connected"
    });
});

const server = http.createServer(app);
initSocket(server);

const startServer = async () =>{
    try{
        await connectDB();
        const PORT = process.env.PORT || 5000;
        server.listen(PORT, () => {
            console.log(`Server is running at http://localhost:${PORT}`);
        });
    }catch(error){
        console.error('Failed to start server:', error.message);
        process.exit(1);
    }  
};

startServer();