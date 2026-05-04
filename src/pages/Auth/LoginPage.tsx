import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleWaitList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || phone.length < 9) return;
    
    setIsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setIsLoading(false);
      navigate('/verify-otp', { state: { phone } });
    }, 1000);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-5 bg-white">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <div className="w-16 h-16 bg-emerald-600 rounded-[20px] flex items-center justify-center mx-auto mb-6 shadow-lg rotate-3">
            <span className="text-3xl font-extrabold text-white">P</span>
          </div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Welcome to PamojaFund</h2>
          <p className="text-slate-500 mt-2 font-medium">Enter your phone number to continue</p>
        </div>

        <form onSubmit={handleWaitList} className="space-y-6">
          <div className="space-y-2.5">
            <label htmlFor="phone" className="text-xs font-bold uppercase tracking-wider text-slate-500 block">Phone Number</label>
            <div className="flex">
              <span className="inline-flex items-center px-4 rounded-l-[16px] border border-r-0 border-slate-200 bg-slate-50 text-slate-600 font-bold tracking-wide">
                +254
              </span>
              <Input
                id="phone"
                type="tel"
                placeholder="712 345 678"
                className="rounded-l-none h-14 rounded-r-[16px] border-slate-200 text-lg font-bold text-slate-800 tracking-widest focus:ring-emerald-600"
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 9))}
                autoComplete="tel-national"
              />
            </div>
          </div>

          <Button type="submit" className="w-full h-14 text-lg bg-slate-800 hover:bg-slate-900 text-white shadow-xl rounded-[20px] shadow-slate-900/20 font-bold" size="lg" disabled={isLoading || phone.length < 9}>
            {isLoading ? 'Sending OTP...' : 'Continue'}
          </Button>
        </form>

        <p className="text-center text-xs font-semibold text-slate-400 mt-8">
          By continuing, you agree to our Terms of Service and Privacy Policy.
        </p>
      </div>
    </div>
  );
}
