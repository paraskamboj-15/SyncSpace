// const express = require("express");
// const http = require("http");
// const { Server } = require("socket.io");
// const cors = require("cors");

// const app = express();
// app.use(cors());

// // HTTP server banaya aur usko Socket.io ke sath attach kiya
// const server = http.createServer(app);
// const io = new Server(server, {
//   cors: {
//     origin: "*", // Abhi ke liye sabhi ko allow kar rahe hain (React app kisi bhi port par chal sake)
//     methods: ["GET", "POST"],
//   },
// });

// // Jab bhi koi naya user connect hota hai
// io.on("connection", (socket) => {
//   console.log("User Connected:", socket.id);

//   // 1. User room join karta hai
//   socket.on("join-room", (roomId, userId, userName) => {
//     socket.join(roomId);
//     // Room ke baaki sabhi logo ko batao ki naya user aaya hai
//     socket.to(roomId).emit("user-connected", { userId, userName });

//     console.log(`User ${userName} (${userId}) joined room: ${roomId}`);

//     // 2. Disconnect hone par baaki logo ko batao
//     socket.on("disconnect", () => {
//       console.log("User Disconnected:", userId, "from room:", roomId, "Name:", userName);
//       socket.to(roomId).emit("user-disconnected", userId, userName);
//     });
//   });

//   // --- WebRTC Signaling Logic ---
//   // Jab user A apna video stream 'offer' karta hai
//   socket.on("offer", (offer, roomId, senderName) => {
//     socket.to(roomId).emit("offer", offer, senderName);
//   });

//   // Jab user B us offer ka 'answer' deta hai
//   socket.on("answer", (answer, roomId) => {
//     socket.to(roomId).emit("answer", answer);
//   });

//   // ICE Candidates (Network details like IP address) exchange karna
//   socket.on("ice-candidate", (candidate, roomId) => {
//     socket.to(roomId).emit("ice-candidate", candidate);
//   });
// });

// const PORT = process.env.PORT || 8000;
// server.listen(PORT, () => {
//   console.log(`🚀 Signaling Server is running on port ${PORT}`);
// });



const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

io.on('connection', (socket) => {
    console.log('User Connected:', socket.id);

    // 1. Join Room Logic with Max Limit
    socket.on('join-room', (roomId, userId, userName) => {
        // Room size check karo
        const room = io.sockets.adapter.rooms.get(roomId);
        const numClients = room ? room.size : 0;

        // Agar 2 log pehle se hain, toh UI Warning trigger karo
        if (numClients >= 2) {
            socket.emit('room-full');
            console.log(`Blocked: User [${userName}] tried to join full room: ${roomId}`);
            return;
        }

        socket.join(roomId);
        socket.to(roomId).emit('user-connected', { userId, userName });

        console.log(`User [${userName}] joined room: ${roomId} (Total: ${numClients + 1})`);
        
        socket.on('disconnect', () => {
            console.log(`User Disconnected: ${userName}`);
            socket.to(roomId).emit('user-disconnected', { userId });
        });
    });

    // 2. Chat Message Handling
    socket.on('send-message', ({ roomId, message, senderName, time }) => {
        // Sender ko chhod kar doosre bande ko message bhej do
        socket.to(roomId).emit('receive-message', { message, senderName, time });
    });

    // 3. WebRTC Signaling
    socket.on('offer', (offer, roomId, senderName) => {
        socket.to(roomId).emit('offer', { offer, senderName });
    });

    socket.on('answer', (answer, roomId) => {
        socket.to(roomId).emit('answer', answer);
    });

    socket.on('ice-candidate', (candidate, roomId) => {
        socket.to(roomId).emit('ice-candidate', candidate);
    });
});

const PORT = process.env.PORT || 8000;
server.listen(PORT, () => {
    console.log(`🚀 Signaling Server is running on port ${PORT}`);
});