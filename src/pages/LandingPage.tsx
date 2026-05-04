import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Heart, Users, TrendingUp } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)]">
      {/* Hero Section */}
      <section className="px-4 py-12 md:py-24 text-center flex flex-col items-center justify-center bg-slate-100/50">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#DCFCE7] text-[#166534] text-sm font-semibold mb-6">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          Live M-Pesa Fundraising
        </div>
        <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-800 mb-4 max-w-2xl leading-tight">
          Fund Anything, <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-emerald-400">Together.</span>
        </h1>
        <p className="text-lg text-slate-500 mb-8 max-w-xl mx-auto font-medium">
          Start a digital harambee in seconds. Accept M-Pesa contributions instantly, track progress in real-time, and host live fundraising events.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto px-4">
          <Button size="lg" asChild className="w-full sm:w-auto shadow-xl shadow-emerald-600/20">
            <Link to="/create">Start a Fundraiser</Link>
          </Button>
          <Button size="lg" variant="outline" asChild className="w-full sm:w-auto">
            <Link to="/explore">Explore Causes</Link>
          </Button>
        </div>
      </section>

      {/* Trust Section */}
      <section className="py-12 px-4 border-t border-slate-200 bg-white">
        <div className="max-w-4xl mx-auto">
          <p className="text-center text-sm font-semibold text-slate-400 mb-8 uppercase tracking-widest">Trusted by & Secured with</p>
          <div className="flex flex-wrap justify-center gap-8 md:gap-16 opacity-70 grayscale">
            {/* Mock logos */}
            <div className="flex items-center gap-2 text-xl font-bold font-mono text-slate-800">
              <span className="bg-emerald-600 text-white px-2 py-0.5 rounded-lg">M</span>-PESA
            </div>
            <div className="flex items-center gap-2 text-xl font-bold text-slate-800">
              <ShieldCheck className="w-6 h-6 text-slate-800" />
              SecurePay
            </div>
          </div>
        </div>
      </section>

      {/* How it Works */}
      <section className="py-16 px-4 bg-slate-50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl md:text-3xl font-extrabold text-center mb-12 text-slate-800">How PamojaFund Works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-[24px] bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center mb-6 shadow-sm">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">1. Create a Cause</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Tell your story, set a goal, and publish your fundraiser in minutes.</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-[24px] bg-[#D1FAE5] text-emerald-600 flex items-center justify-center mb-6 shadow-sm border border-[#A7F3D0]">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">2. Share & Go Live</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Share via WhatsApp, or host a Live session to engage donors in real-time.</p>
            </div>
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-[24px] bg-slate-100 border border-slate-200 text-slate-800 flex items-center justify-center mb-6 shadow-sm">
                <TrendingUp className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg mb-2 text-slate-800">3. Receive via M-Pesa</h3>
              <p className="text-slate-500 text-sm leading-relaxed">Funds are deposited securely and instantly tracking progress live.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
