import React, { useState, useRef, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuthStore } from '@/store/useAuthStore';

export default function VerifyOTPPage() {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [isLoading, setIsLoading] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const navigate = useNavigate();
  const location = useLocation();
  const phone = location.state?.phone || '';
  const login = useAuthStore(state => state.login);

  useEffect(() => {
    if (!phone) {
      navigate('/login');
    }
    inputRefs.current[0]?.focus();
  }, [phone, navigate]);

  const handleChange = (index: number, value: string) => {
    if (value.length > 1) value = value.slice(-1);
    // Allow numeric only
    if (value && !/^\d+$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Auto-focus next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // Submit if all filled
    if (index === 5 && value && newOtp.every(v => v !== '')) {
      handleVerify(newOtp.join(''));
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = (code: string) => {
    setIsLoading(true);
    // Simulate API verification
    setTimeout(() => {
      login({ id: 'user-1', phone: `+254${phone}`, name: 'Kenyan User' }, 'mock-jwt-token');
      setIsLoading(false);
      navigate('/dashboard');
    }, 1000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.every(v => v !== '')) {
      handleVerify(otp.join(''));
    }
  };

  return (
    <div className="flex flex-col items-center flex-1 justify-center min-h-[calc(100vh-4rem)] p-5 bg-white">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Verify your number</h2>
          <p className="text-slate-500 mt-2 font-medium">
            We've sent a 6-digit code to <br/>
            <span className="font-extrabold text-slate-800 tracking-wide">+254 {phone}</span>
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="flex justify-center gap-2 md:gap-3">
            {otp.map((digit, index) => (
              <input
                key={index}
                ref={el => inputRefs.current[index] = el}
                type="text"
                inputMode="numeric"
                className="w-12 h-14 md:w-14 md:h-16 text-center text-2xl md:text-3xl font-extrabold rounded-[16px] md:rounded-[20px] border border-slate-200 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-all text-slate-800"
                value={digit}
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
              />
            ))}
          </div>

          <Button 
            type="submit" 
            className="w-full h-14 text-lg bg-slate-800 hover:bg-slate-900 text-white shadow-xl rounded-[20px] shadow-slate-900/20 font-bold" 
            size="lg" 
            disabled={isLoading || otp.some(v => v === '')}
          >
            {isLoading ? 'Verifying...' : 'Verify & Continue'}
          </Button>
        </form>

        <div className="text-center">
          <button className="text-sm font-extrabold text-emerald-600 hover:text-emerald-700 transition-colors">
            Resend Code
          </button>
        </div>
      </div>
    </div>
  );
}
