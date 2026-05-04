import React from 'react';
import { Link } from 'react-router-dom';
import { useAuthStore } from '@/store/useAuthStore';
import { useFundraiserStore } from '@/store/useFundraiserStore';
import { Button } from '@/components/ui/button';
import { formatKES } from '@/lib/utils';
import { PlusCircle, Heart, ArrowRight } from 'lucide-react';

export default function Dashboard() {
  const { user } = useAuthStore();
  const { fundraisers } = useFundraiserStore();

  const userFundraisers = fundraisers; // Mock showing all for now

  return (
    <div className="p-4 md:py-8 md:px-0 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-br from-[#064E3B] to-[#059669] rounded-[32px] p-8 text-white shadow-lg">
        <h1 className="text-3xl font-extrabold mb-2 tracking-tight">Jambo, {user?.name || 'User'}! 👋</h1>
        <p className="text-emerald-100 text-sm mb-8 font-medium">Ready to make a difference today?</p>
        
        <div className="flex gap-4">
          <div className="bg-white/20 rounded-[20px] p-5 flex-1 backdrop-blur-sm border border-white/10">
            <p className="text-xs text-emerald-100 mb-1 font-semibold uppercase tracking-wider">Your Impact</p>
            <p className="text-2xl font-bold">{formatKES(26000)}</p>
          </div>
          <div className="bg-white/20 rounded-[20px] p-5 flex-1 backdrop-blur-sm border border-white/10">
            <p className="text-xs text-emerald-100 mb-1 font-semibold uppercase tracking-wider">Supported</p>
            <p className="text-2xl font-bold">4 Causes</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-extrabold text-xl text-slate-800">Get Started</h2>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Link to="/create" className="flex flex-col items-center justify-center gap-3 bg-white border border-slate-200 rounded-[24px] p-6 hover:border-emerald-600 hover:shadow-md transition-all group">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center group-hover:bg-emerald-600 group-hover:text-white transition-colors">
              <PlusCircle className="w-6 h-6" />
            </div>
            <span className="font-bold text-sm text-center text-slate-800">Create Fundraiser</span>
          </Link>
          <Link to="/explore" className="flex flex-col items-center justify-center gap-3 bg-white border border-slate-200 rounded-[24px] p-6 hover:border-blue-600 hover:shadow-md transition-all group">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
              <Heart className="w-6 h-6" />
            </div>
            <span className="font-bold text-sm text-center text-slate-800">Support a Cause</span>
          </Link>
        </div>
      </section>

      {/* Recommended Fundraisers */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-extrabold text-xl text-slate-800">Trending Now</h2>
          <Button variant="link" size="sm" className="px-0 h-auto font-bold text-emerald-600">View All <ArrowRight className="w-4 h-4 ml-1"/></Button>
        </div>
        
        <div className="space-y-6">
          {userFundraisers.map((fundraiser) => {
            const progress = Math.min((fundraiser.currentAmount / fundraiser.targetAmount) * 100, 100);
            return (
              <Link key={fundraiser.id} to={`/fundraiser/${fundraiser.id}`} className="block bg-slate-100 rounded-[24px] overflow-hidden hover:shadow-lg transition-all border border-slate-100">
                {fundraiser.coverImage && (
                  <div className="h-40 w-full bg-slate-200 relative flex items-center justify-center">
                    <img src={fundraiser.coverImage} alt={fundraiser.title} className="w-full h-full object-cover" />
                    {fundraiser.isLive && (
                      <div className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse shadow-sm flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-white block"></span> LIVE
                      </div>
                    )}
                  </div>
                )}
                <div className="p-5">
                  <div className="text-[11px] font-bold text-emerald-600 mb-2 uppercase tracking-widest">{fundraiser.category}</div>
                  <h3 className="font-extrabold text-slate-800 line-clamp-1 mb-1 text-lg">{fundraiser.title}</h3>
                  <p className="text-xs text-slate-500 mb-4 font-medium">by {fundraiser.organizer.name}</p>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-500">Raised: {formatKES(fundraiser.currentAmount)}</span>
                      <span className="text-slate-800">{Math.round(progress)}%</span>
                    </div>
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </section>
    </div>
  );
}
