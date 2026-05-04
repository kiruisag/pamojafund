import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useFundraiserStore } from '@/store/useFundraiserStore';
import { formatKES } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Share2, Heart, Clock, ChevronLeft, Wifi } from 'lucide-react';
import * as Tabs from '@radix-ui/react-tabs';
import * as Dialog from '@radix-ui/react-dialog';
import { socket } from '@/lib/socket';

import { QRCodeSVG } from 'qrcode.react';

// First batch: layout and colors up to stats

export default function FundraiserDetail() {
  const { id } = useParams<{ id: string }>();
  const { fundraisers, contributions } = useFundraiserStore();
  
  const fundraiser = fundraisers.find(f => f.id === id);
  const fundraiserContributions = contributions[id || ''] || [];

  const [showPayment, setShowPayment] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: fundraiser?.title,
          text: `Please support ${fundraiser?.title}`,
          url: window.location.href,
        });
      } catch (err) {
        console.error('Error sharing', err);
      }
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    }
  };

  useEffect(() => {
    socket.connect();
    
    if (id) {
      socket.emit('join_fundraiser', id);
    }

    const handleNewContribution = (contribution: any) => {
      // Prevent duplicate processing if we already have it
      if (id) {
        const existing = useFundraiserStore.getState().contributions[id]?.find(c => c.id === contribution.id);
        if (!existing) {
          useFundraiserStore.getState().addContribution(id, contribution);
        }
      }
    };

    const handleFundraiserUpdated = (data: any) => {
      if (id && data.fundraiserId === id) {
        // Find existing total
        const f = useFundraiserStore.getState().fundraisers.find(f => f.id === id);
        if (f && f.currentAmount < data.currentAmount) {
           // We'll update by the difference
           const diff = data.currentAmount - f.currentAmount;
           useFundraiserStore.getState().updateFundraiserAmount(id, diff);
        }
      }
    };

    socket.on('new_contribution', handleNewContribution);
    socket.on('fundraiser_updated', handleFundraiserUpdated);

    return () => {
      if (id) {
        socket.emit('leave_fundraiser', id);
      }
      socket.off('new_contribution', handleNewContribution);
      socket.off('fundraiser_updated', handleFundraiserUpdated);
      // We don't disconnect entirely here in case other components use it, but we can if it's the only one
    };
  }, [id]);

  if (!fundraiser) return <div className="p-8 text-center text-slate-500">Fundraiser not found.</div>;

  const progress = Math.min((fundraiser.currentAmount / fundraiser.targetAmount) * 100, 100);

  return (
    <div className="pb-24 bg-slate-50 min-h-screen">
      {/* Header Image & Back */}
      <div className="relative h-64 md:h-80 w-full bg-slate-200">
        <img src={fundraiser.coverImage} alt={fundraiser.title} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        
        <Link to="/dashboard" className="absolute top-4 left-4 w-10 h-10 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors">
          <ChevronLeft className="w-6 h-6" />
        </Link>

        {fundraiser.isLive && (
          <Link to={`/fundraiser/${fundraiser.id}/live`} className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 rounded-full text-sm font-bold flex items-center gap-2 shadow-lg animate-pulse transition-colors">
            <Wifi className="w-4 h-4" /> LIVE
          </Link>
        )}
      </div>

      {/* Main Content */}
      <div className="px-5 py-6 max-w-2xl mx-auto -mt-6 relative bg-white rounded-t-[32px] shadow-[0_-8px_16px_rgba(0,0,0,0.02)]">
        <div className="inline-block px-3 py-1 bg-slate-100 border border-slate-200 text-emerald-600 text-[11px] font-bold rounded-lg mb-3 tracking-widest uppercase">
          {fundraiser.category}
        </div>
        <h1 className="text-2xl md:text-3xl font-extrabold text-slate-800 leading-tight mb-6">
          {fundraiser.title}
        </h1>

        {/* Organizer */}
        <div className="flex items-center gap-4 mb-8 p-4 rounded-[24px] bg-slate-50 border border-slate-100">
          <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-xl">
            {fundraiser.organizer.name.charAt(0)}
          </div>
          <div className="flex-1">
            <p className="text-xs text-slate-500 font-medium uppercase tracking-wider mb-0.5">Organized by</p>
            <p className="font-bold text-slate-800 flex items-center gap-1.5 text-lg">
              {fundraiser.organizer.name}
              {fundraiser.organizer.isVerified && <ShieldCheck className="w-5 h-5 text-emerald-500" />}
            </p>
          </div>
          <Button variant="ghost" size="icon" className="text-slate-400 bg-white shadow-sm border border-slate-100 rounded-full w-10 h-10 hover:bg-slate-50" onClick={() => setShowShare(true)}>
            <Share2 className="w-4 h-4" />
          </Button>
        </div>

        {/* Progress Stats */}
        <div className="mb-8 p-6 rounded-[32px] bg-white border border-slate-200 shadow-sm">
          <div className="flex items-baseline gap-2 mb-3">
            <span className="text-4xl font-extrabold text-slate-800 tracking-tight">{formatKES(fundraiser.currentAmount)}</span>
            <span className="text-sm font-semibold text-slate-500">raised of {formatKES(fundraiser.targetAmount)} goal</span>
          </div>
          <div className="h-4 bg-slate-100 rounded-full overflow-hidden mb-4 border border-slate-200/50">
            <div 
              className="h-full bg-emerald-600 rounded-full transition-all duration-1000 ease-out" 
              style={{ width: `${progress}%` }} 
            />
          </div>
          <div className="flex justify-between text-sm font-semibold text-slate-500">
            <span className="flex items-center gap-1.5"><Heart className="w-4 h-4 text-emerald-500" /> {fundraiserContributions.length} contributions</span>
            {fundraiser.deadline && <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> 14 days left</span>}
          </div>
        </div>

        {/* Tabs */}
        <Tabs.Root defaultValue="about" className="flex flex-col">
          <Tabs.List className="flex border-b border-slate-200 mb-6 w-full overflow-x-auto hide-scrollbar gap-6">
            <Tabs.Trigger value="about" className="pb-3 text-sm font-semibold text-slate-500 data-[state=active]:text-emerald-600 data-[state=active]:border-b-2 data-[state=active]:border-emerald-600 outline-none whitespace-nowrap transition-colors">
              About
            </Tabs.Trigger>
            <Tabs.Trigger value="donations" className="pb-3 text-sm font-semibold text-slate-500 data-[state=active]:text-emerald-600 data-[state=active]:border-b-2 data-[state=active]:border-emerald-600 outline-none whitespace-nowrap transition-colors">
              Contributions ({fundraiserContributions.length})
            </Tabs.Trigger>
          </Tabs.List>

          <Tabs.Content value="about" className="text-slate-600 leading-relaxed space-y-4 outline-none pb-8 text-sm md:text-base">
            <p className="whitespace-pre-wrap">{fundraiser.description}</p>
          </Tabs.Content>

          <Tabs.Content value="donations" className="outline-none pb-8 space-y-4">
            {fundraiserContributions.length === 0 ? (
              <div className="text-center py-12 text-slate-500 bg-slate-50 rounded-[24px]">
                <Heart className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <p>No contributions yet. Be the first!</p>
              </div>
            ) : (
              fundraiserContributions.map((c) => (
                <div key={c.id} className="flex gap-4 p-5 rounded-[24px] bg-white border border-slate-200/60 shadow-sm">
                  <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold shrink-0 text-lg border border-slate-200">
                    {c.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-1">
                      <p className="font-bold text-slate-800">{c.name}</p>
                      <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Just now</span>
                    </div>
                    <span className="font-extrabold text-emerald-600 text-lg block mb-2">{formatKES(c.amount)}</span>
                    {c.message && <p className="text-sm text-slate-600 italic bg-slate-50 p-3 rounded-xl border border-slate-100">"{c.message}"</p>}
                  </div>
                </div>
              ))
            )}
          </Tabs.Content>
        </Tabs.Root>
      </div>

      {/* Sticky CTA */}
      <div className="fixed bottom-0 left-0 right-0 p-4 border-t border-slate-200 bg-white/90 backdrop-blur-xl z-10 safe-area-pb">
        <div className="max-w-2xl mx-auto flex gap-3">
          <Button className="flex-1 text-lg shadow-xl shadow-emerald-600/20 rounded-[24px]" size="lg" onClick={() => setShowPayment(true)}>
            Contribute via M-Pesa
          </Button>
        </div>
      </div>

      {/* Render MPesa Modal visually within this file for simplicity, or we can route to it. Let's conditionally render it. */}
      {showPayment && (
        <PaymentModal fundraiserId={fundraiser.id} onClose={() => setShowPayment(false)} fundraiserAmount={fundraiser.currentAmount} />
      )}

      {showShare && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-end justify-center p-0 animate-in fade-in duration-200" onClick={(e) => {
          if (e.target === e.currentTarget) setShowShare(false);
        }}>
          <div className="bg-white w-full max-w-md rounded-t-[32px] p-6 pb-24 animate-in slide-in-from-bottom-full duration-300 shadow-2xl relative">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-extrabold text-slate-800">Share Fundraiser</h3>
              <button onClick={() => setShowShare(false)} className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
                ✕
              </button>
            </div>
            
            <div className="flex flex-col items-center mb-8">
               <div className="p-4 bg-white rounded-[24px] border border-slate-200 shadow-sm mb-4">
                  <QRCodeSVG value={window.location.href} size={160} level="M" fgColor="#1E293B" />
               </div>
               <p className="text-sm font-semibold text-slate-500">Scan to view on mobile</p>
            </div>

            <div className="space-y-4">
              <Button asChild className="w-full bg-[#25D366] hover:bg-[#1DA851] text-white flex gap-2 rounded-[20px] font-bold" size="lg">
                <a href={`https://wa.me/?text=Please%20support%20${encodeURIComponent(fundraiser.title)}%20${encodeURIComponent(window.location.href)}`} target="_blank" rel="noreferrer">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.347-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.876 1.213 3.074.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
                  Share on WhatsApp
                </a>
              </Button>
              <Button className="w-full flex gap-2 rounded-[20px] font-bold border-slate-200 text-slate-700 bg-slate-50 hover:bg-slate-100" variant="outline" size="lg" onClick={handleNativeShare}>
                <Share2 className="w-5 h-5" /> Share / Copy Link
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Payment Modal Component
function PaymentModal({ fundraiserId, onClose, fundraiserAmount }: { fundraiserId: string, onClose: () => void, fundraiserAmount: number }) {
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success'>('idle');
  const addContribution = useFundraiserStore(state => state.addContribution);
  const updateFundraiserAmount = useFundraiserStore(state => state.updateFundraiserAmount);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || Number(amount) < 10) return;
    
    setStatus('loading');
    // Simulate STK Push
    setTimeout(() => {
      setStatus('success');
      setTimeout(() => {
        const contribution = {
          id: `c-${Date.now()}`,
          name: 'You (M-Pesa)',
          amount: Number(amount),
          message,
          timestamp: new Date().toISOString()
        };
        addContribution(fundraiserId, contribution);
        updateFundraiserAmount(fundraiserId, Number(amount));
        
        // Emit to server for real-time broadcast
        socket.emit('new_contribution', {
          fundraiserId,
          contribution
        });
        socket.emit('fundraiser_updated', {
          fundraiserId,
          currentAmount: fundraiserAmount + Number(amount)
        });

        onClose();
      }, 2000);
    }, 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4 animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-md rounded-t-[32px] md:rounded-[32px] p-8 pb-safe animate-in slide-in-from-bottom-full md:slide-in-from-bottom-8 duration-300 shadow-2xl">
        <div className="flex justify-between items-center mb-8">
          <h3 className="text-2xl font-extrabold text-slate-800">M-Pesa Contribution</h3>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center bg-slate-100 hover:bg-slate-200 rounded-full text-slate-500 transition-colors">
            ✕
          </button>
        </div>

        {status === 'idle' && (
          <form onSubmit={handleSubmit} className="space-y-6">
             <div>
              <label className="text-xs font-bold text-slate-500 mb-2 block uppercase tracking-wider">Amount (KES)</label>
              <div className="relative">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">KSh</span>
                <input 
                  type="number" 
                  min="10"
                  className="w-full h-16 pl-16 pr-5 rounded-[20px] bg-slate-50 border border-slate-200 text-2xl font-extrabold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-all"
                  placeholder="500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  autoFocus
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-500 mb-2 block uppercase tracking-wider">Message (Optional)</label>
              <textarea 
                className="w-full h-28 p-5 rounded-[20px] bg-slate-50 border border-slate-200 text-slate-800 font-medium resize-none focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-all"
                placeholder="Leave words of encouragement..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <Button type="submit" size="lg" className="w-full bg-[#16A34A] hover:bg-[#15803D] text-white rounded-[20px] font-bold text-lg h-16 shadow-lg shadow-green-600/20" disabled={!amount || Number(amount) < 10}>
              Pay with M-Pesa
            </Button>
          </form>
        )}

        {status === 'loading' && (
          <div className="py-16 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 border-4 border-emerald-100 border-t-emerald-600 rounded-full animate-spin mb-8" />
            <h4 className="text-xl font-extrabold text-slate-800 mb-2">Check your phone</h4>
            <p className="text-slate-500 font-medium">Waiting for you to enter PIN on the M-Pesa prompt...</p>
          </div>
        )}

        {status === 'success' && (
          <div className="py-16 flex flex-col items-center justify-center text-center animate-in zoom-in-95">
            <div className="w-24 h-24 bg-[#D1FAE5] text-emerald-600 rounded-full flex items-center justify-center mb-8 border border-[#A7F3D0]">
              <ShieldCheck className="w-12 h-12" />
            </div>
            <h4 className="text-2xl font-extrabold text-slate-800 mb-3">Payment Successful!</h4>
            <p className="text-slate-500 font-medium">Thank you for your generous contribution.</p>
          </div>
        )}
      </div>
    </div>
  );
}
