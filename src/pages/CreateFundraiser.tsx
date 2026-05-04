import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useFundraiserStore } from '@/store/useFundraiserStore';
import { useAuthStore } from '@/store/useAuthStore';
import { ArrowLeft, Upload, CheckCircle2 } from 'lucide-react';

export default function CreateFundraiser() {
  const [step, setStep] = useState(1);
  const navigate = useNavigate();
  const addFundraiser = useFundraiserStore(state => state.addFundraiser);
  const { user } = useAuthStore();

  const [formData, setFormData] = useState({
    title: '',
    category: '',
    description: '',
    targetAmount: '',
    coverImage: ''
  });

  const [isLoading, setIsLoading] = useState(false);

  const categories = ['Medical', 'Education', 'Funeral', 'Emergency', 'Business', 'Other'];

  const handleNext = () => setStep(s => s + 1);
  const handlePrev = () => setStep(s => s - 1);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    // Mock API call
    setTimeout(() => {
      const newId = `f-${Date.now()}`;
      addFundraiser({
        id: newId,
        title: formData.title,
        category: formData.category,
        description: formData.description,
        targetAmount: Number(formData.targetAmount),
        currentAmount: 0,
        organizer: { id: user?.id || 'anon', name: user?.name || 'Anonymous', isVerified: false },
        isLive: false,
        coverImage: formData.coverImage || 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=1000&auto=format&fit=crop',
        createdAt: new Date().toISOString()
      });
      setIsLoading(false);
      navigate(`/fundraiser/${newId}`);
    }, 1500);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] bg-white">
      {/* Header */}
      <div className="flex items-center p-4 border-b border-slate-100">
        <button onClick={() => step > 1 ? handlePrev() : navigate(-1)} className="p-2 -ml-2 text-slate-500 hover:text-slate-900 bg-slate-50 rounded-full">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 text-center font-extrabold text-slate-800">
          Step {step} of 3
        </div>
        <div className="w-9"></div> {/* Spacer for centering */}
      </div>

      {/* Progress */}
      <div className="h-1.5 bg-slate-100 w-full mb-8">
        <div 
          className="h-full bg-emerald-600 transition-all duration-300 ease-in-out" 
          style={{ width: `${(step / 3) * 100}%` }}
        />
      </div>

      <div className="flex-1 overflow-y-auto px-5 pb-24">
        <div className="max-w-md mx-auto">
          {step === 1 && (
            <div className="space-y-8 animate-in slide-in-from-right-4 fade-in">
              <div>
                <h2 className="text-3xl font-extrabold text-slate-800 mb-2">What are you fundraising for?</h2>
                <p className="text-slate-500 font-medium">Let's start with the basics.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Fundraiser Title</label>
                  <Input 
                    placeholder="e.g. Help rebuild our community center" 
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    className="h-14 rounded-[20px] bg-slate-50 border-slate-200 px-5 text-slate-800 font-semibold focus:ring-emerald-600"
                  />
                </div>

                <div className="space-y-2.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Category</label>
                  <div className="grid grid-cols-2 gap-3">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setFormData({...formData, category: cat})}
                        className={`p-4 rounded-[20px] border-2 text-sm font-bold transition-all ${
                          formData.category === cat 
                            ? 'border-emerald-600 bg-emerald-50 text-emerald-700' 
                            : 'border-slate-100 bg-white text-slate-600 hover:border-slate-200'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-8 animate-in slide-in-from-right-4 fade-in">
              <div>
                <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Set your goal & tell your story</h2>
                <p className="text-slate-500 font-medium">Be clear and transparent with your donors.</p>
              </div>

              <div className="space-y-6">
                <div className="space-y-2.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Target Amount (KES)</label>
                  <div className="relative">
                    <span className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 font-bold">KSh</span>
                    <Input 
                      type="number" 
                      placeholder="50,000" 
                      className="pl-16 h-16 rounded-[20px] bg-slate-50 border-slate-200 text-2xl font-extrabold text-slate-800 focus:ring-emerald-600"
                      value={formData.targetAmount}
                      onChange={(e) => setFormData({...formData, targetAmount: e.target.value})}
                    />
                  </div>
                </div>

                <div className="space-y-2.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500">Your Story</label>
                  <textarea 
                    className="w-full h-40 rounded-[20px] border-2 border-slate-100 bg-slate-50 p-5 text-sm font-medium text-slate-800 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent transition-all"
                    placeholder="Describe why you are raising funds and how the money will be used..."
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-8 animate-in slide-in-from-right-4 fade-in">
              <div>
                <h2 className="text-3xl font-extrabold text-slate-800 mb-2">Add a cover photo</h2>
                <p className="text-slate-500 font-medium">Fundraisers with photos raise 3x more.</p>
              </div>

              <div className="space-y-6">
                <button 
                  type="button" 
                  className="w-full h-56 rounded-[24px] border-2 border-dashed border-slate-200 bg-slate-50 flex flex-col items-center justify-center gap-3 hover:bg-slate-100 transition-colors focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  onClick={() => setFormData({...formData, coverImage: 'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?q=80&w=1000&auto=format&fit=crop'})}
                >
                  {formData.coverImage ? (
                    <div className="relative w-full h-full rounded-[22px] overflow-hidden p-2">
                      <img src={formData.coverImage} className="w-full h-full object-cover rounded-[16px] shadow-sm" alt="Cover" />
                      <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity rounded-[22px] m-2">
                        <p className="text-white font-bold">Change Photo</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="w-14 h-14 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shadow-sm">
                        <Upload className="w-7 h-7" />
                      </div>
                      <span className="font-bold text-slate-600">Tap to upload image</span>
                    </>
                  )}
                </button>

                {formData.coverImage && (
                  <div className="flex items-start gap-4 p-5 bg-[#D1FAE5] rounded-[24px] text-emerald-800 border border-[#A7F3D0]">
                    <CheckCircle2 className="w-6 h-6 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-extrabold text-base mb-1">Looking good!</p>
                      <p className="text-sm font-medium opacity-80 leading-relaxed">You're ready to publish and start receiving M-Pesa contributions.</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="fixed bottom-0 left-0 right-0 p-5 bg-white border-t border-slate-100 safe-area-pb lg:static lg:bg-transparent lg:border-none">
        <div className="max-w-md mx-auto">
          {step < 3 ? (
            <Button 
              className="w-full h-14 text-lg shadow-xl shadow-emerald-600/20" 
              size="lg" 
              onClick={handleNext}
              disabled={(step === 1 && (!formData.title || !formData.category)) || (step === 2 && (!formData.targetAmount || !formData.description))}
            >
              Continue
            </Button>
          ) : (
            <Button 
              className="w-full h-14 text-lg shadow-xl shadow-emerald-600/20" 
              size="lg" 
              onClick={handleSubmit}
              disabled={isLoading || !formData.coverImage}
            >
              {isLoading ? 'Creating...' : 'Publish Fundraiser'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
