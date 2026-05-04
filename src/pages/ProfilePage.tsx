import React from 'react';
import { useAuthStore } from '@/store/useAuthStore';
import { useFundraiserStore } from '@/store/useFundraiserStore';
import { formatKES } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { CreditCard, LogOut, Settings, Award, TrendingUp, Users } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

export default function ProfilePage() {
  const { user, logout } = useAuthStore();
  const { fundraisers, contributions } = useFundraiserStore();

  const myFundraisers = fundraisers.filter(f => f.organizer.id === user?.id);
  const totalRaised = myFundraisers.reduce((acc, f) => acc + f.currentAmount, 0);

  const myContributions = myFundraisers.flatMap(f => contributions[f.id] || []);
  const totalDonations = myContributions.length;
  const averageContribution = totalDonations > 0 ? totalRaised / totalDonations : 0;

  const handleExportCSV = () => {
    const headers = ['Date', 'Name', 'Amount (KES)', 'Message'];
    const rows = myContributions.map(c => [
      new Date(c.timestamp).toLocaleString(),
      c.name,
      c.amount,
      `"${c.message || ''}"`
    ]);
    
    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', 'contributions.csv');
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  // Mock data for chart
  const data = [
    { day: 'Mon', amount: 4000 },
    { day: 'Tue', amount: 3000 },
    { day: 'Wed', amount: 15000 },
    { day: 'Thu', amount: 20000 },
    { day: 'Fri', amount: 25000 },
    { day: 'Sat', amount: 18000 },
    { day: 'Sun', amount: 32000 },
  ];

  return (
    <div className="p-4 md:py-8 space-y-6">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-16 h-16 rounded-full bg-slate-200 text-slate-800 flex items-center justify-center text-xl font-bold">
          {user?.name?.charAt(0) || 'U'}
        </div>
        <div className="flex-1">
          <h2 className="text-xl font-extrabold text-slate-800">{user?.name || 'User'}</h2>
          <p className="text-slate-500 text-sm">{user?.phone}</p>
        </div>
        <Button variant="ghost" size="icon" onClick={logout} className="text-slate-400 hover:text-red-500">
          <LogOut className="w-5 h-5" />
        </Button>
      </div>

      {myFundraisers.length > 0 ? (
        <>
          <div className="bg-slate-800 text-white rounded-[32px] p-8 shadow-xl">
            <p className="text-slate-400 text-sm mb-1 font-semibold uppercase tracking-wider">Total Raised</p>
            <h3 className="text-4xl font-extrabold text-emerald-400 mb-6">{formatKES(totalRaised)}</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-8">
              <div className="bg-white/10 rounded-[20px] p-4 backdrop-blur-sm border border-white/10">
                <div className="flex items-center gap-2 text-emerald-300 mb-2">
                  <Users className="w-4 h-4" />
                  <p className="text-xs font-bold uppercase tracking-wider">Donations</p>
                </div>
                <p className="text-2xl font-bold text-white">{totalDonations}</p>
              </div>
              <div className="bg-white/10 rounded-[20px] p-4 backdrop-blur-sm border border-white/10">
                <div className="flex items-center gap-2 text-emerald-300 mb-2">
                  <TrendingUp className="w-4 h-4" />
                  <p className="text-xs font-bold uppercase tracking-wider">Avg. Gift</p>
                </div>
                <p className="text-2xl font-bold text-white">{formatKES(averageContribution)}</p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button className="flex-1 bg-white text-slate-900 hover:bg-slate-100 font-bold rounded-[16px] h-12">
                Withdraw to M-Pesa
              </Button>
              <Button onClick={handleExportCSV} variant="outline" className="flex-1 bg-emerald-900 border-emerald-700 text-white hover:bg-emerald-800 font-bold rounded-[16px] h-12">
                Export CSV
              </Button>
            </div>
          </div>

          <div>
            <h3 className="font-extrabold text-slate-800 mb-4 mt-6">This Week's Performance</h3>
            <div className="h-64 w-full bg-white border border-slate-200 rounded-[24px] p-6 shadow-sm">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#059669" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#059669" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748B' }} tickFormatter={(val) => `KES ${val/1000}k`} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: '1px solid #E2E8F0', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)' }}
                    formatter={(value: number) => [formatKES(value), 'Amount']}
                  />
                  <Area type="monotone" dataKey="amount" stroke="#059669" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      ) : (
        <div className="text-center py-12 bg-white rounded-[24px] border border-slate-200 shadow-sm">
          <Award className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800 mb-2">No active campaigns</h3>
          <p className="text-slate-500 mb-4">Start fundraising to see your dashboard stats here.</p>
          <Button asChild>
            <a href="/create">Create Fundraiser</a>
          </Button>
        </div>
      )}

      {/* Settings / Links */}
      <div className="space-y-3 mt-8">
        <button className="w-full flex items-center justify-between p-5 bg-white border border-slate-200 rounded-[24px] hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">
          <div className="flex items-center gap-3 text-slate-700">
            <CreditCard className="w-5 h-5 text-slate-400" />
            <span className="font-semibold">Payment Methods</span>
          </div>
        </button>
        <button className="w-full flex items-center justify-between p-5 bg-white border border-slate-200 rounded-[24px] hover:bg-slate-50 hover:border-slate-300 transition-all shadow-sm">
          <div className="flex items-center gap-3 text-slate-700">
            <Settings className="w-5 h-5 text-slate-400" />
            <span className="font-semibold">Account Settings</span>
          </div>
        </button>
      </div>

    </div>
  );
}
