# 🚀 SyncSpace - Real-Time P2P Video Collaboration

SyncSpace is a high-performance, real-time video conferencing and chat application. It leverages WebRTC for ultra-low latency peer-to-peer media streaming and Socket.io for a custom signaling server. 

Designed with a focus on premium UI/UX and robust hardware handling, it provides a seamless 1-to-1 meeting experience without the need for external media routing servers.

## ✨ Core Features
- **P2P Video & Audio Streaming:** Direct browser-to-browser media tracks using WebRTC (`RTCPeerConnection`), ensuring encrypted and low-latency communication.
- **Custom Signaling Server:** Built a lightweight Node.js/Socket.io backend to handle room joining, offer/answer generation, and ICE candidate exchange.
- **Real-Time Text Chat:** Synchronized in-call messaging channel using web sockets.
- **Advanced Media Control:** Bulletproof camera/microphone toggling, strict React lifecycle management to prevent memory leaks, and hardware light sync.
- **State Persistence:** User's audio and video preferences are saved via `localStorage` to prevent sudden media access upon reconnection.
- **Room Capacity Management:** Backend-enforced maximum room size limits to prevent WebRTC mesh network overload.
- **Premium UI/UX:** Pixel-perfect, glassmorphism-inspired interface built with Tailwind CSS, featuring custom loaders and error states for blocked permissions.

## 🛠️ Technical Architecture & Stack

### Frontend (Client)
- **Framework:** React.js (Vite)
- **Styling:** Tailwind CSS (v3)
- **Real-Time Engine:** WebRTC API (`getUserMedia`, `RTCPeerConnection`, `MediaStream`)
- **Icons:** Lucide React

### Backend (Signaling Server)
- **Runtime:** Node.js
- **Framework:** Express.js
- **WebSockets:** Socket.io
- **Architecture:** Mesh Topology (1-to-1 optimized)

## 🚀 Quick Start (Local Development)

The application requires both the frontend and backend servers to run concurrently.

**1. Start the Signaling Server (Backend)**
```bash
cd backend
npm install
npm run dev