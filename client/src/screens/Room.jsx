// import { useEffect, useRef, useState } from "react";
// import { useLocation, useParams, useNavigate } from "react-router-dom";
// import { io } from "socket.io-client";
// import {
//   Mic,
//   MicOff,
//   Video as VideoIcon,
//   VideoOff,
//   PhoneOff,
//   User,
//   AlertTriangle,
// } from "lucide-react";

// const socket = io("http://localhost:8000");

// // Free Google STUN Servers (Network IPs dhoondhne ke liye)
// const iceServers = {
//   iceServers: [
//     { urls: "stun:stun.l.google.com:19302" },
//     { urls: "stun:stun1.l.google.com:19302" },
//   ],
// };

// const Room = () => {
//   const { roomId } = useParams();
//   const location = useLocation();
//   const navigate = useNavigate();

//   const userName = location.state?.userName || "Guest";

//   const [remoteUserName, setRemoteUserName] = useState("Waiting...");
//   const [isMuted, setIsMuted] = useState(
//     () => localStorage.getItem("syncspace_mic") === "off",
//   );
//   const [isVideoOff, setIsVideoOff] = useState(
//     () => localStorage.getItem("syncspace_cam") === "off",
//   );
//   const [permissionError, setPermissionError] = useState(false);
//   const [isRemoteConnected, setIsRemoteConnected] = useState(false); // Doosra banda aaya ya nahi

//   // VIDEO REFS
//   const myVideoRef = useRef();
//   const remoteVideoRef = useRef();

//   // CORE WEBRTC & SOCKET REFS
//   const streamRef = useRef(null);
//   const peerConnectionRef = useRef(null);

//   useEffect(() => {
//     let isCancelled = false;

//     const initCall = async () => {
//       try {
//         // 1. Local Media (Camera/Mic) Access karna
//         const myStream = await navigator.mediaDevices.getUserMedia({
//           video: !isVideoOff,
//           audio: true,
//         });

//         if (isCancelled) {
//           myStream.getTracks().forEach((track) => track.stop());
//           return;
//         }

//         if (isMuted) {
//           const audioTrack = myStream.getAudioTracks()[0];
//           if (audioTrack) audioTrack.enabled = false;
//         }

//         streamRef.current = myStream;
//         if (myVideoRef.current) myVideoRef.current.srcObject = myStream;

//         setPermissionError(false);

//         // 2. Socket Connection & Signaling Listeners Setup karna
//         socket.emit("join-room", roomId, socket.id, userName);

//         // Jab naya user join kare (Hum Call Initiate karenge - Offer bhejenge)
//         socket.on("user-connected", async (userId, remoteName) => {
//           console.log("Remote User Connected:", userId, remoteName);
//           setRemoteUserName(remoteName);
//           setIsRemoteConnected(true);
//           createPeerConnection();

//           // Local tracks ko Peer Connection mein add karna
//             myStream.getTracks().forEach(track => peerConnectionRef.current.addTrack(track, myStream));
//         //   streamRef.current
//         //     .getTracks()
//         //     .forEach((track) =>
//         //       peerConnectionRef.current.addTrack(track, streamRef.current),
//         //     );

//           // WebRTC Offer banana aur bhejni
//           const offer = await peerConnectionRef.current.createOffer();
//           await peerConnectionRef.current.setLocalDescription(offer);
//           socket.emit("offer", offer, roomId, userName);
//         });

//         // Jab samne wale se Offer aaye
//         socket.on("offer", async (offer, remoteName) => {
//           console.log("Received WebRTC Offer");
//           setRemoteUserName(remoteName);
//           setIsRemoteConnected(true);
//           createPeerConnection();

//             myStream.getTracks().forEach(track => peerConnectionRef.current.addTrack(track, myStream));
//         //   streamRef.current
//         //     .getTracks()
//         //     .forEach((track) =>
//         //       peerConnectionRef.current.addTrack(track, streamRef.current),
//         //     );

//           await peerConnectionRef.current.setRemoteDescription(
//             new RTCSessionDescription(offer),
//           );
//           const answer = await peerConnectionRef.current.createAnswer();
//           await peerConnectionRef.current.setLocalDescription(answer);
//           socket.emit("answer", answer, roomId);
//         });

//         // Jab samne wale se Answer aaye
//         socket.on("answer", async (answer) => {
//           console.log("Received WebRTC Answer");
//           await peerConnectionRef.current.setRemoteDescription(
//             new RTCSessionDescription(answer),
//           );
//         });

//         // Jab Network Candidates exchange ho rahe hon
//         socket.on("ice-candidate", async (candidate) => {
//           if (peerConnectionRef.current) {
//             await peerConnectionRef.current.addIceCandidate(
//               new RTCIceCandidate(candidate),
//             );
//           }
//         });

//         // Jab remote user leave kare
//         socket.on("user-disconnected", () => {
//           setIsRemoteConnected(false);
//           if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
//           if (peerConnectionRef.current) peerConnectionRef.current.close();
//         });
//       } catch (error) {
//         console.error("Media initialization error:", error);
//         setPermissionError(true);
//       }
//     };

//     initCall();

//     return () => {
//       isCancelled = true;
//       if (streamRef.current)
//         streamRef.current.getTracks().forEach((track) => track.stop());
//       if (peerConnectionRef.current) peerConnectionRef.current.close();
//       socket.off("user-connected");
//       socket.off("offer");
//       socket.off("answer");
//       socket.off("ice-candidate");
//       socket.off("user-disconnected");
//     };
//   }, [roomId]);

//   // Peer Connection Object Create karna (The Backbone of WebRTC)
//   const createPeerConnection = () => {
//     if (peerConnectionRef.current) return;

//     const pc = new RTCPeerConnection(iceServers);
//     peerConnectionRef.current = pc;

//     // Network Candidates dhoondh kar backend server ke through pass karna
//     pc.onicecandidate = (event) => {
//       if (event.candidate) {
//         socket.emit("ice-candidate", event.candidate, roomId);
//       }
//     };

//     // JAISE HI REMOTE STREAM AAYE, USE VIDEO TAG MEIN SET KARO
//     pc.ontrack = (event) => {
//       console.log("Got Remote Stream Track! 🎬");
//       if (remoteVideoRef.current) {
//         remoteVideoRef.current.srcObject = event.streams[0];
//       }
//     };
//   };

//   // UI CONTROLS HANDLERS
//   const toggleAudio = () => {
//     if (streamRef.current) {
//       const audioTrack = streamRef.current.getAudioTracks()[0];
//       if (audioTrack) {
//         const newState = !audioTrack.enabled;
//         audioTrack.enabled = newState;
//         setIsMuted(!newState);
//         localStorage.setItem("syncspace_mic", !newState ? "off" : "on");
//       }
//     }
//   };

//   const toggleVideo = async () => {
//     if (permissionError) return;

//     if (isVideoOff) {
//       try {
//         const newStream = await navigator.mediaDevices.getUserMedia({
//           video: true,
//         });
//         const newVideoTrack = newStream.getVideoTracks()[0];
//         const audioTrack = streamRef.current?.getAudioTracks()[0];

//         const combinedStream = new MediaStream();
//         combinedStream.addTrack(newVideoTrack);
//         if (audioTrack) combinedStream.addTrack(audioTrack);

//         streamRef.current = combinedStream;
//         if (myVideoRef.current) myVideoRef.current.srcObject = combinedStream;

//         // Agar active call chal rahi hai, toh peer connection mein bhi track replace karna hoga
//         if (peerConnectionRef.current) {
//           const senders = peerConnectionRef.current.getSenders();
//           const videoSender = senders.find((s) => s.track?.kind === "video");
//           if (videoSender) videoSender.replaceTrack(newVideoTrack);
//         }

//         setIsVideoOff(false);
//         localStorage.setItem("syncspace_cam", "on");
//       } catch (error) {
//         console.error("Camera restart error:", error);
//       }
//     } else {
//       const videoTrack = streamRef.current?.getVideoTracks()[0];
//       if (videoTrack) videoTrack.stop();
//       setIsVideoOff(true);
//       localStorage.setItem("syncspace_cam", "off");
//     }
//   };

//   const handleLeaveRoom = () => {
//     if (streamRef.current)
//       streamRef.current.getTracks().forEach((track) => track.stop());
//     if (peerConnectionRef.current) peerConnectionRef.current.close();
//     navigate("/");
//   };

//   return (
//     <div className="min-h-screen bg-[#0f172a] text-white flex flex-col">
//       {/* Top Nav */}
//       <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center backdrop-blur-md">
//         <div className="flex items-center gap-3">
//           <div className="bg-indigo-500/20 p-2 rounded-lg text-indigo-400">
//             <VideoIcon size={20} />
//           </div>
//           <h1 className="text-xl font-bold tracking-tight">SyncSpace</h1>
//         </div>
//         <div className="bg-slate-800 px-4 py-1.5 rounded-full border border-slate-700 text-sm font-medium text-slate-300">
//           Room Code:{" "}
//           <span className="text-white tracking-wider ml-1">{roomId}</span>
//         </div>
//       </div>

//       {/* Video Grid */}
//       <div className="flex-1 p-6 flex items-center justify-center">
//         <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full max-w-6xl">
//           {/* Local Video Container */}
//           <div className="relative rounded-2xl overflow-hidden bg-slate-800 aspect-video border border-slate-700 shadow-2xl">
//             {permissionError && (
//               <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 border-2 border-rose-500/50 z-20">
//                 <AlertTriangle size={48} className="text-rose-500 mb-4" />
//                 <p className="text-white font-bold text-lg mb-1">
//                   Camera/Mic Blocked
//                 </p>
//                 <p className="text-slate-400 text-sm max-w-xs text-center">
//                   Please allow media permissions in your browser address bar to
//                   join the call.
//                 </p>
//               </div>
//             )}

//             <video
//               ref={myVideoRef}
//               autoPlay
//               muted
//               playsInline
//               className={`w-full h-full object-cover transform scale-x-[-1] ${isVideoOff || permissionError ? "hidden" : "block"}`}
//             />

//             {isVideoOff && !permissionError && (
//               <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-800 z-10">
//                 <div className="w-20 h-20 bg-slate-700 rounded-full flex items-center justify-center mb-3">
//                   <User size={40} className="text-slate-400" />
//                 </div>
//                 <p className="text-slate-400 font-medium">Camera is off</p>
//               </div>
//             )}

//             <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-2 z-30">
//               <span className="text-sm font-medium">{userName} (You)</span>
//               {isMuted && <MicOff size={14} className="text-rose-400" />}
//             </div>
//           </div>

//           {/* Remote Video Container */}
//           <div className="relative rounded-2xl overflow-hidden bg-slate-800 aspect-video border border-slate-700 shadow-2xl flex items-center justify-center">
//             <video
//               ref={remoteVideoRef}
//               autoPlay
//               playsInline
//               className={`w-full h-full object-cover ${isRemoteConnected ? "block" : "hidden"}`}
//             />

//             {!isRemoteConnected && (
//               <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-800 z-10 border-dashed border-2 border-slate-600 rounded-2xl">
//                 <div className="text-center animate-pulse">
//                   <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-3">
//                     <User size={32} className="text-slate-500" />
//                   </div>
//                   <p className="text-slate-400 font-medium">
//                     Waiting for someone to join...
//                   </p>
//                 </div>
//               </div>
//             )}

//             {/* {isRemoteConnected && (
//               <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 z-20">
//                 <span className="text-sm font-medium">Remote Peer</span>
//               </div>
//             )} */}
//             {isRemoteConnected && (
//               <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 z-20">
//                 <span className="text-sm font-medium">{remoteUserName}</span>
//               </div>
//             )}
//           </div>
//         </div>
//       </div>

//       {/* Controls */}
//       <div className="h-24 bg-slate-900/80 border-t border-slate-800 backdrop-blur-lg flex items-center justify-center gap-4">
//         <button
//           onClick={toggleAudio}
//           className={`p-4 rounded-full transition-all ${isMuted || permissionError ? "bg-rose-500/20 text-rose-400 border border-rose-500/50" : "bg-slate-700 text-white hover:bg-slate-600"}`}
//         >
//           {isMuted || permissionError ? (
//             <MicOff size={24} />
//           ) : (
//             <Mic size={24} />
//           )}
//         </button>

//         <button
//           onClick={toggleVideo}
//           className={`p-4 rounded-full transition-all ${isVideoOff || permissionError ? "bg-rose-500/20 text-rose-400 border border-rose-500/50" : "bg-slate-700 text-white hover:bg-slate-600"}`}
//         >
//           {isVideoOff || permissionError ? (
//             <VideoOff size={24} />
//           ) : (
//             <VideoIcon size={24} />
//           )}
//         </button>

//         <button
//           onClick={handleLeaveRoom}
//           className="p-4 rounded-full bg-rose-600 text-white hover:bg-rose-500 transition-all shadow-[0_0_15px_rgba(225,29,72,0.4)] ml-4"
//         >
//           <PhoneOff size={24} />
//         </button>
//       </div>
//     </div>
//   );
// };

// export default Room;

import { useEffect, useRef, useState } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { Mic, MicOff, Video as VideoIcon, VideoOff, PhoneOff, User, AlertTriangle, MessageSquare, Send, AlertCircle } from 'lucide-react';

const socket = io('http://localhost:8000');

const iceServers = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

const Room = () => {
  const { roomId } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  const userName = location.state?.userName || 'Guest';

  // Hardware & Permission States
  const [isMuted, setIsMuted] = useState(() => localStorage.getItem('syncspace_mic') === 'off');
  const [isVideoOff, setIsVideoOff] = useState(() => localStorage.getItem('syncspace_cam') === 'off');
  const [permissionError, setPermissionError] = useState(false);
  
  // Connection States
  const [isRemoteConnected, setIsRemoteConnected] = useState(false);
  const [remoteUserName, setRemoteUserName] = useState('Waiting...');
  const [isRoomFull, setIsRoomFull] = useState(false); // NAYA: Room Full State

  // Chat States
  const [showChat, setShowChat] = useState(true);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');

  // Refs
  const myVideoRef = useRef();
  const remoteVideoRef = useRef();
  const streamRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const chatEndRef = useRef(null);

  // Auto-scroll for chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    let isCancelled = false;

    const initCall = async () => {
      try {
        const myStream = await navigator.mediaDevices.getUserMedia({
          video: !isVideoOff, 
          audio: true
        });
        
        if (isCancelled) {
          myStream.getTracks().forEach(track => track.stop());
          return;
        }

        if (isMuted) {
          const audioTrack = myStream.getAudioTracks()[0];
          if (audioTrack) audioTrack.enabled = false;
        }

        streamRef.current = myStream;
        if (myVideoRef.current) myVideoRef.current.srcObject = myStream;
        setPermissionError(false);

        // SOCKET LISTENERS
        socket.emit('join-room', roomId, socket.id, userName);

        // NAYA: Handle Room Full
        socket.on('room-full', () => {
          setIsRoomFull(true);
          if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
        });

        // NAYA: Handle Receive Chat
        socket.on('receive-message', (data) => {
          setMessages(prev => [...prev, data]);
        });

        socket.on('user-connected', async ({ userId, userName: remoteName }) => {
          setRemoteUserName(remoteName);
          setIsRemoteConnected(true);
          createPeerConnection();
          
          streamRef.current.getTracks().forEach(track => peerConnectionRef.current.addTrack(track, streamRef.current));
          
          const offer = await peerConnectionRef.current.createOffer();
          await peerConnectionRef.current.setLocalDescription(offer);
          socket.emit('offer', offer, roomId, userName); 
        });

        socket.on('offer', async ({ offer, senderName }) => {
          setRemoteUserName(senderName);
          setIsRemoteConnected(true);
          createPeerConnection();
          
          streamRef.current.getTracks().forEach(track => peerConnectionRef.current.addTrack(track, streamRef.current));
          
          await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(offer));
          const answer = await peerConnectionRef.current.createAnswer();
          await peerConnectionRef.current.setLocalDescription(answer);
          socket.emit('answer', answer, roomId);
        });

        socket.on('answer', async (answer) => {
          await peerConnectionRef.current.setRemoteDescription(new RTCSessionDescription(answer));
        });

        socket.on('ice-candidate', async (candidate) => {
          if (peerConnectionRef.current) {
            await peerConnectionRef.current.addIceCandidate(new RTCIceCandidate(candidate));
          }
        });

        socket.on('user-disconnected', () => {
          setIsRemoteConnected(false);
          setRemoteUserName('Waiting...');
          if (remoteVideoRef.current) remoteVideoRef.current.srcObject = null;
          if (peerConnectionRef.current) peerConnectionRef.current.close();
          peerConnectionRef.current = null; 
        });

      } catch (error) {
        console.error("Media initialization error:", error);
        setPermissionError(true);
      }
    };

    initCall();

    return () => {
      isCancelled = true;
      if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
      if (peerConnectionRef.current) peerConnectionRef.current.close();
      socket.off('room-full');
      socket.off('receive-message');
      socket.off('user-connected');
      socket.off('offer');
      socket.off('answer');
      socket.off('ice-candidate');
      socket.off('user-disconnected');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  const createPeerConnection = () => {
    if (peerConnectionRef.current) return;
    const pc = new RTCPeerConnection(iceServers);
    peerConnectionRef.current = pc;

    pc.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit('ice-candidate', event.candidate, roomId);
      }
    };

    pc.ontrack = (event) => {
      if (remoteVideoRef.current) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };
  };

  // Chat Submission
  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageData = {
      message: newMessage,
      senderName: userName,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    // Update local state and emit to server
    setMessages(prev => [...prev, { ...messageData, isMe: true }]);
    socket.emit('send-message', { roomId, ...messageData });
    setNewMessage('');
  };

  const toggleAudio = () => {
    if (streamRef.current) {
      const audioTrack = streamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        const newState = !audioTrack.enabled;
        audioTrack.enabled = newState;
        setIsMuted(!newState);
        localStorage.setItem('syncspace_mic', !newState ? 'off' : 'on');
      }
    }
  };

  const toggleVideo = async () => {
    if (permissionError) return;

    if (isVideoOff) {
      try {
        const newStream = await navigator.mediaDevices.getUserMedia({ video: true });
        const newVideoTrack = newStream.getVideoTracks()[0];
        const audioTrack = streamRef.current?.getAudioTracks()[0];
        
        const combinedStream = new MediaStream();
        combinedStream.addTrack(newVideoTrack);
        if (audioTrack) combinedStream.addTrack(audioTrack);
        
        streamRef.current = combinedStream;
        if (myVideoRef.current) myVideoRef.current.srcObject = combinedStream;

        if (peerConnectionRef.current) {
          const senders = peerConnectionRef.current.getSenders();
          const videoSender = senders.find(s => s.track?.kind === 'video');
          if (videoSender) videoSender.replaceTrack(newVideoTrack);
        }
        
        setIsVideoOff(false);
        localStorage.setItem('syncspace_cam', 'on');
      } catch (error) {
        console.error("Camera restart error:", error);
      }
    } else {
      const videoTrack = streamRef.current?.getVideoTracks()[0];
      if (videoTrack) videoTrack.stop();
      setIsVideoOff(true);
      localStorage.setItem('syncspace_cam', 'off');
    }
  };

  const handleLeaveRoom = () => {
    if (streamRef.current) streamRef.current.getTracks().forEach(track => track.stop());
    if (peerConnectionRef.current) peerConnectionRef.current.close();
    navigate('/');
  };

  // FULL SCREEN WARNING UI (Agar 3rd user aata hai)
  if (isRoomFull) {
    return (
      <div className="min-h-screen bg-[#0f172a] flex flex-col items-center justify-center p-6 text-center">
        <div className="bg-slate-800/50 p-10 rounded-3xl border border-slate-700 max-w-md w-full shadow-2xl backdrop-blur-xl">
          <div className="bg-rose-500/20 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle size={40} className="text-rose-500" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-3">Room is Full</h1>
          <p className="text-slate-400 mb-8 leading-relaxed">
            The room <b>{roomId}</b> already has the maximum number of participants. Please wait for someone to leave or create a new room.
          </p>
          <button 
            onClick={() => navigate('/')}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 px-4 rounded-xl transition-all shadow-[0_0_15px_rgba(79,70,229,0.3)]"
          >
            Return to Lobby
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#0f172a] text-white flex flex-col overflow-hidden">
      {/* Top Nav */}
      <div className="h-16 px-6 border-b border-slate-800 bg-slate-900/80 flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="bg-indigo-500/20 p-2 rounded-lg text-indigo-400">
            <VideoIcon size={20} />
          </div>
          <h1 className="text-xl font-bold tracking-tight">SyncSpace</h1>
        </div>
        <div className="bg-slate-800 px-4 py-1.5 rounded-full border border-slate-700 text-sm font-medium text-slate-300">
          Room Code: <span className="text-white tracking-wider ml-1">{roomId}</span>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Side: Video Grid */}
        <div className="flex-1 p-4 lg:p-6 flex items-center justify-center overflow-y-auto">
          <div className={`grid gap-4 lg:gap-6 w-full max-w-6xl ${isRemoteConnected ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 max-w-3xl'}`}>
            
            {/* Local Video */}
            <div className="relative rounded-2xl overflow-hidden bg-slate-800 aspect-video border border-slate-700 shadow-xl">
              {permissionError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900 border-2 border-rose-500/50 z-20">
                  <AlertTriangle size={48} className="text-rose-500 mb-4" />
                  <p className="text-white font-bold text-lg mb-1">Camera/Mic Blocked</p>
                </div>
              )}

              <video 
                ref={myVideoRef} autoPlay muted playsInline 
                className={`w-full h-full object-cover transform scale-x-[-1] ${isVideoOff || permissionError ? 'hidden' : 'block'}`} 
              />

              {isVideoOff && !permissionError && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-800 z-10">
                  <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mb-3">
                    <User size={32} className="text-slate-400" />
                  </div>
                  <p className="text-slate-400 font-medium">Camera is off</p>
                </div>
              )}
              
              <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 flex items-center gap-2 z-30">
                <span className="text-sm font-medium">{userName} (You)</span>
                {isMuted && <MicOff size={14} className="text-rose-400" />}
              </div>
            </div>

            {/* Remote Video Container */}
            <div className={`relative rounded-2xl overflow-hidden bg-slate-800 aspect-video border border-slate-700 shadow-xl flex items-center justify-center ${isRemoteConnected ? 'block' : 'hidden md:flex'}`}>
              <video 
                ref={remoteVideoRef} autoPlay playsInline 
                className={`w-full h-full object-cover transform scale-x-[-1] ${isRemoteConnected ? 'block' : 'hidden'}`} 
              />

              {!isRemoteConnected && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-800 z-10 border-dashed border-2 border-slate-600 rounded-2xl">
                  <div className="text-center animate-pulse">
                    <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mx-auto mb-3">
                      <User size={32} className="text-slate-500" />
                    </div>
                    <p className="text-slate-400 font-medium">Waiting for someone to join...</p>
                  </div>
                </div>
              )}
              
              {isRemoteConnected && (
                <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-lg border border-white/10 z-20">
                  <span className="text-sm font-medium">{remoteUserName}</span>
                </div>
              )}
            </div>

          </div>
        </div>

        {/* Right Side: Chat Panel */}
        <div className={`w-full lg:w-96 bg-slate-900 border-l border-slate-800 flex flex-col shrink-0 ${showChat ? 'block absolute lg:relative inset-y-0 right-0 z-40' : 'hidden'}`}>
          <div className="p-4 border-b border-slate-800 bg-slate-900/50 backdrop-blur-md flex justify-between items-center">
            <h2 className="font-semibold flex items-center gap-2">
              <MessageSquare size={18} className="text-indigo-400" /> In-Call Messages
            </h2>
            {/* Close chat button for mobile */}
            <button onClick={() => setShowChat(false)} className="lg:hidden text-slate-400 hover:text-white">
              <PhoneOff size={18} />
            </button>
          </div>
          
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900/50">
            {messages.length === 0 ? (
              <div className="text-center text-slate-500 text-sm mt-10">
                Messages sent here will be seen by everyone in the call.
              </div>
            ) : (
              messages.map((msg, idx) => (
                <div key={idx} className={`flex flex-col ${msg.isMe ? 'items-end' : 'items-start'}`}>
                  <span className="text-xs text-slate-500 mb-1">{msg.senderName} • {msg.time}</span>
                  <div className={`px-4 py-2.5 rounded-2xl max-w-[85%] text-sm ${msg.isMe ? 'bg-indigo-600 text-white rounded-br-none' : 'bg-slate-800 text-slate-200 border border-slate-700 rounded-bl-none'}`}>
                    {msg.message}
                  </div>
                </div>
              ))
            )}
            <div ref={chatEndRef} />
          </div>

          <form onSubmit={handleSendMessage} className="p-4 bg-slate-900 border-t border-slate-800">
            <div className="relative">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type a message..."
                className="w-full bg-slate-800 border border-slate-700 rounded-full pl-4 pr-12 py-3 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50"
              />
              <button 
                type="submit" 
                disabled={!newMessage.trim()}
                className="absolute right-1.5 top-1.5 bottom-1.5 bg-indigo-600 disabled:bg-slate-700 p-2 rounded-full text-white transition-colors"
              >
                <Send size={16} />
              </button>
            </div>
          </form>
        </div>

      </div>

      {/* Bottom Controls */}
      <div className="h-20 bg-slate-900/90 border-t border-slate-800 backdrop-blur-xl flex items-center justify-center gap-3 md:gap-6 shrink-0 z-50">
        <button onClick={toggleAudio} className={`p-3.5 md:p-4 rounded-full transition-all ${isMuted || permissionError ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50' : 'bg-slate-700 text-white hover:bg-slate-600'}`}>
          {isMuted || permissionError ? <MicOff size={22} /> : <Mic size={22} />}
        </button>
        
        <button onClick={toggleVideo} className={`p-3.5 md:p-4 rounded-full transition-all ${isVideoOff || permissionError ? 'bg-rose-500/20 text-rose-400 border border-rose-500/50' : 'bg-slate-700 text-white hover:bg-slate-600'}`}>
          {isVideoOff || permissionError ? <VideoOff size={22} /> : <VideoIcon size={22} />}
        </button>

        {/* Chat Toggle Button */}
        <button onClick={() => setShowChat(!showChat)} className={`p-3.5 md:p-4 rounded-full transition-all ${showChat ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/50' : 'bg-slate-700 text-white hover:bg-slate-600'}`}>
          <MessageSquare size={22} />
        </button>

        <button onClick={handleLeaveRoom} className="p-3.5 md:p-4 rounded-full bg-rose-600 text-white hover:bg-rose-500 transition-all shadow-[0_0_15px_rgba(225,29,72,0.4)] ml-2 md:ml-4">
          <PhoneOff size={22} />
        </button>
      </div>
    </div>
  );
};

export default Room;