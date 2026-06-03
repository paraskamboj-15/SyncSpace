import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Keyboard, Sparkles } from 'lucide-react';

const Lobby = () => {
  const [userName, setUserName] = useState('');
  const [roomId, setRoomId] = useState('');
  const navigate = useNavigate();

  // Handle Form Submit
  const handleJoinRoom = (e) => {
    e.preventDefault();
    if (!roomId || !userName) return;
    
    // User ko room mein bhejenge, aur sath mein uska naam (state) bhi pass karenge
    navigate(`/room/${roomId}`, { state: { userName } });
  };

  // Random Room ID generator (taaki user ko khud na sochna pade)
  const generateRandomRoom = () => {
    const randomId = Math.random().toString(36).substring(2, 9);
    setRoomId(randomId);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0f172a] p-4">
      {/* Background Glow Effects */}
      <div className="absolute top-1/3 left-1/4 w-96 h-96 bg-indigo-500/20 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Main Glassmorphism Card */}
      <div className="w-full max-w-md bg-slate-800/60 backdrop-blur-xl p-8 rounded-3xl border border-slate-700/50 shadow-2xl relative z-10">
        
        <div className="text-center mb-8">
          <div className="bg-indigo-500/20 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
            <Video size={32} className="text-indigo-400" />
          </div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">SyncSpace</h1>
          <p className="text-slate-400 text-sm">Premium Peer-to-Peer Video Collaboration</p>
        </div>

        <form onSubmit={handleJoinRoom} className="space-y-5">
          {/* Name Input */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Display Name</label>
            <input
              type="text"
              required
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              placeholder="e.g. Paras Kamboj"
              className="w-full bg-slate-900/50 border border-slate-700 rounded-xl px-4 py-3.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
            />
          </div>

          {/* Room ID Input */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Room Code</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Keyboard size={18} className="text-slate-500" />
              </div>
              <input
                type="text"
                required
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                placeholder="Enter a room code"
                className="w-full bg-slate-900/50 border border-slate-700 rounded-xl pl-11 pr-4 py-3.5 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
              />
            </div>
            
            {/* Generate Random Room Button */}
            <button 
              type="button" 
              onClick={generateRandomRoom}
              className="mt-2 text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors"
            >
              <Sparkles size={14} /> Generate a random room code
            </button>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 px-4 rounded-xl shadow-[0_0_20px_rgba(79,70,229,0.3)] transition-all duration-200 mt-4 active:scale-[0.98]"
          >
            Join Room
          </button>
        </form>

      </div>
    </div>
  );
};

export default Lobby;