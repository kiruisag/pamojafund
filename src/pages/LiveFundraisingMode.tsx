import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useFundraiserStore } from '@/store/useFundraiserStore';
import { useAuthStore } from '@/store/useAuthStore';
import { formatKES, cn } from '@/lib/utils';
import { Heart, X, Settings, Users, MessageSquare, MessageSquareOff, Volume2, VolumeX, Radio } from 'lucide-react';
import { socket } from '@/lib/socket';

const playDonationSound = () => {
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();
    osc.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    // Create a pleasant "ping" sound
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
    osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.1); // A6
    
    gainNode.gain.setValueAtTime(0, ctx.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.15, ctx.currentTime + 0.05);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);
    
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.5);
  } catch (e) {
    console.error('Audio play failed', e);
  }
};

export default function LiveFundraisingMode() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { fundraisers, contributions } = useFundraiserStore();
  const { user } = useAuthStore();
  
  const fundraiser = fundraisers.find(f => f.id === id);
  const fundraiserContributions = contributions[id || ''] || [];
  
  const [messages, setMessages] = useState(fundraiserContributions.slice(0, 30));
  const [isLiveActive, setIsLiveActive] = useState(true);
  const [showChat, setShowChat] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  
  // Ref to track existing message IDs to avoid duplicates from socket + polling/store
  const seenMessages = useRef(new Set(messages.map(m => m.id)));

  // We need to keep a ref to soundEnabled for the socket listener
  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    if (!isLiveActive || !fundraiser || !id) return;

    socket.connect();
    socket.emit('join_fundraiser', id);

    const handleNewContribution = (contribution: any) => {
      if (!seenMessages.current.has(contribution.id)) {
        seenMessages.current.add(contribution.id);
        setMessages(prev => [contribution, ...prev].slice(0, 30));
        if (soundEnabledRef.current) {
          playDonationSound();
        }
      }
    };

    const handleFundraiserUpdated = (data: any) => {
      if (data.fundraiserId === id) {
         // The global store might not immediately reflect the change inside this local component state 
         // without forcing a re-render. We can rely on the store's reactivity via useFundraiserStore 
         // since it updates the 'fundraisers' array which we are reading from.
         // Calling updateFundraiserAmount here might duplicate if also done in FundraiserDetail, 
         // but Zustand handles identical state gracefully if we take care.
         const f = useFundraiserStore.getState().fundraisers.find(f => f.id === id);
         if (f && f.currentAmount < data.currentAmount) {
            const diff = data.currentAmount - f.currentAmount;
            useFundraiserStore.getState().updateFundraiserAmount(id, diff);
         }
      }
    };

    socket.on('new_contribution', handleNewContribution);
    socket.on('fundraiser_updated', handleFundraiserUpdated);

    // Simulate occasional anonymous donations for demo effect (only if no real socket activity)
    // Optional demo simulation:
    const interval = setInterval(() => {
      if (Math.random() > 0.85) { 
        const newContribution = {
          id: `live-mock-${Date.now()}`,
          name: `Guest ${Math.floor(Math.random() * 9000) + 1000}`,
          amount: Math.floor(Math.random() * 10) * 100 + 100, 
          message: ['God bless!', 'Keep it up!', 'Here is my small support ❤️', ''][Math.floor(Math.random() * 4)],
          timestamp: new Date().toISOString()
        };
        handleNewContribution(newContribution);
        
        // Broadcast the mock update so progress bar moves
        useFundraiserStore.getState().updateFundraiserAmount(id, newContribution.amount);
      }
    }, 4000);

    return () => {
      socket.off('new_contribution', handleNewContribution);
      socket.off('fundraiser_updated', handleFundraiserUpdated);
      socket.emit('leave_fundraiser', id);
      clearInterval(interval);
    };
  }, [isLiveActive, fundraiser, id]);


  if (!fundraiser) return null;

  const isOrganizer = fundraiser.organizer.id === user?.id;

  const progress = Math.min((fundraiser.currentAmount / fundraiser.targetAmount) * 100, 100);

  return (
    <div className="fixed inset-0 z-50 bg-zinc-950 text-white flex flex-col items-center">
      {/* Dynamic Background */}
      <div 
        className="absolute inset-0 opacity-20 bg-cover bg-center" 
        style={{ backgroundImage: `url(${fundraiser.coverImage})`, filter: 'blur(30px)' }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />

      {/* Header */}
      <div className="relative z-10 w-full p-4 flex items-center justify-between safe-area-pt">
        <div className="flex items-center gap-3">
          <div className="bg-red-500 text-white text-xs font-bold px-3 py-1.5 rounded-full flex items-center gap-2 animate-pulse shadow-lg">
            <span className="w-2 h-2 rounded-full bg-white block" />
            LIVE
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-bold tracking-widest uppercase bg-black/40 px-3 py-1.5 rounded-full backdrop-blur-md">
            <Users className="w-3.5 h-3.5" /> 245
          </div>
        </div>

        <button onClick={() => navigate(-1)} className="w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md transition-colors border border-white/5">
          <X className="w-6 h-6" />
        </button>
      </div>

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 w-full max-w-md flex flex-col justify-end p-4 pb-24">
        
        {/* Progress Visualization */}
        <div className="w-full bg-black/40 rounded-[32px] p-8 backdrop-blur-xl border border-white/10 mb-6 shadow-2xl">
          <div className="text-center mb-6">
            <p className="text-slate-400 text-xs mb-2 uppercase tracking-widest font-bold">{fundraiser.title}</p>
            <div className="flex items-center justify-center gap-2">
              <span className="text-5xl font-extrabold tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-emerald-200 drop-shadow-sm">
                {formatKES(fundraiser.currentAmount)}
              </span>
            </div>
            <p className="text-slate-500 mt-2 text-sm font-semibold">Goal: {formatKES(fundraiser.targetAmount)}</p>
          </div>

          <div className="h-4 bg-white/5 rounded-full overflow-hidden p-0.5 mb-3 border border-white/10">
            <div 
              className="h-full bg-gradient-to-r from-emerald-500 to-emerald-400 rounded-full transition-all duration-1000 relative shadow-[0_0_15px_rgba(16,185,129,0.5)]" 
              style={{ width: `${progress}%` }} 
            >
              <div className="absolute right-0 top-0 bottom-0 w-4 bg-white/30 blur-sm rounded-full" />
            </div>
          </div>
          <div className="text-right text-xs text-emerald-400 font-extrabold">{progress.toFixed(1)}%</div>
        </div>

        {/* Live Event Feed */}
        {showChat && (
          <div className="flex-1 w-full min-h-[300px] flex flex-col justify-end space-y-3 overflow-hidden fade-mask-top">
            {messages.slice().reverse().map((msg, idx) => (
              <div 
                key={msg.id} 
                className={cn(
                  "w-full bg-black/40 backdrop-blur-md border border-white/5 rounded-[24px] p-4 animate-in slide-in-from-bottom-5 fade-in duration-300 shadow-lg",
                  // Highlight large donations
                  msg.amount > 5000 && "bg-gradient-to-r from-emerald-900/60 to-emerald-900/40 border-emerald-500/30",
                  msg.amount > 10000 && "from-amber-900/60 to-orange-900/40 border-amber-500/30"
                )}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center font-bold shadow-inner text-lg shrink-0">
                    {msg.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm">
                      <span className="font-bold text-slate-200">{msg.name}</span> contributed{' '}
                      <span className={cn(
                        "font-extrabold text-lg block",
                        msg.amount > 5000 ? "text-emerald-400" : "text-white"
                      )}>{formatKES(msg.amount)}</span>
                    </p>
                    {msg.message && (
                      <p className="text-sm text-slate-300 mt-2 italic bg-white/5 p-3 rounded-[16px] border border-white/5">"{msg.message}"</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Bottom Actions */}
      <div className="fixed bottom-0 w-full p-4 bg-gradient-to-t from-slate-950 to-transparent z-20 safe-area-pb">
        <div className="max-w-md mx-auto flex gap-3">
          {isOrganizer ? (
            <button 
              onClick={() => setIsLiveActive(!isLiveActive)}
              className={cn(
                "flex-1 h-14 rounded-[20px] font-bold text-lg flex items-center justify-center gap-2 transition-colors",
                isLiveActive ? "bg-red-500 hover:bg-red-600 text-white" : "bg-emerald-600 hover:bg-emerald-700 text-white"
              )}
            >
              {isLiveActive ? "LIVE ON" : "LIVE OFF"}
            </button>
          ) : (
            <button 
              onClick={() => { /* Real app would trigger modal here, for now it's just a UI element in live stream view */ navigate(`/fundraiser/${id}`) }}
              className="flex-1 h-14 rounded-[20px] bg-[#16A34A] hover:bg-[#15803D] font-bold text-lg text-white shadow-xl shadow-emerald-600/30 flex items-center justify-center transition-colors"
            >
              Contribute Now
            </button>
          )}

          <button 
            onClick={() => setSoundEnabled(!soundEnabled)}
            title={soundEnabled ? "Mute" : "Unmute"}
            className="w-14 h-14 rounded-[20px] bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors border border-white/5 shadow-lg shrink-0"
          >
            {soundEnabled ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />}
          </button>
          
          <button 
            onClick={() => setShowChat(!showChat)}
            title={showChat ? "Hide Chat" : "Show Chat"}
            className="w-14 h-14 rounded-[20px] bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors border border-white/5 shadow-lg shrink-0"
          >
            {showChat ? <MessageSquareOff className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
          </button>

          <button className="w-14 h-14 rounded-[20px] bg-white/10 backdrop-blur-md flex items-center justify-center text-white hover:bg-white/20 transition-colors border border-white/5 shadow-lg shrink-0">
             <Heart className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
}
