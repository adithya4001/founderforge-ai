import React, { useState } from 'react';
import { Sparkles, ArrowRight, Loader2, ShieldCheck } from 'lucide-react';
import { apiRequest } from '../api/client';
import { AuthEditorialBackdrop } from './VisualGraphics';

export default function AuthScreen({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/api/auth/login' : '/api/auth/register';
      const payload = mode === 'login' ? { email, password } : { email, full_name: fullName, password };
      const data = await apiRequest(endpoint, { method: 'POST', body: payload });
      onAuthSuccess(data.access_token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoSeed = async (persona) => {
    setError('');
    setDemoLoading(persona);
    try {
      const data = await apiRequest(`/api/workspaces/demo/seed?persona=${persona}`, { method: 'POST' });
      onAuthSuccess(data.access_token, data.user, data.workspace_id);
    } catch (err) {
      setError(err.message);
    } finally {
      setDemoLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 grid lg:grid-cols-12">
      {/* Left Editorial Showcase (5 cols) */}
      <div className="lg:col-span-6 relative overflow-hidden bg-slate-950 border-b lg:border-b-0 lg:border-r border-slate-800/70 p-8 md:p-14 flex flex-col justify-between">
        <AuthEditorialBackdrop />

        <div className="relative z-10 flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-400/40 flex items-center justify-center text-indigo-300 text-xs font-medium">
            FF
          </div>
          <div>
            <div className="text-sm text-slate-100 tracking-tight">FounderForge AI</div>
            <div className="text-[10px] text-slate-500">Memory-powered startup companion</div>
          </div>
        </div>

        <div className="relative z-10 my-10 space-y-6 max-w-lg">
          <div className="text-[10px] uppercase tracking-[0.2em] text-indigo-300/80 flex items-center gap-2">
            <Sparkles className="w-3 h-3" /> Hindsight Cloud · Zero-Leak Workspaces
          </div>
          <h1 className="font-editorial text-5xl md:text-6xl text-slate-100 leading-[1.06] font-normal">
            Know your stack.
            <br />
            <span className="text-indigo-300">Build with clarity.</span>
          </h1>
          <p className="text-sm text-slate-400 leading-relaxed font-light max-w-md">
            Turn your startup vision, team skills, and architecture constraints into calm, persistent guidance—without AI overdependency or data leaks.
          </p>

          {/* Sample Floating Intelligence Card (inspired by 00:00 sample AQI card) */}
          <div className="mt-6 p-5 rounded-3xl bg-slate-900/70 backdrop-blur-md border border-slate-800/90 shadow-2xl max-w-sm space-y-3.5">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-slate-400">
              <span>Live Workspace Preview</span>
              <span className="text-emerald-400 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span> Synced
              </span>
            </div>
            <div className="flex items-end justify-between">
              <div>
                <div className="text-sm text-slate-100">FinPulse AI</div>
                <div className="text-[11px] text-slate-400">FinTech · Isolated Bank</div>
              </div>
              <div className="text-right">
                <div className="font-editorial text-3xl text-emerald-300 leading-none">92</div>
                <div className="text-[10px] text-slate-500 mt-0.5">Readiness</div>
              </div>
            </div>
            <div className="pt-3 border-t border-slate-800/80 text-[11px] text-slate-300 font-light leading-relaxed">
              <span className="text-indigo-300">Next Best Move:</span> Add Redis idempotency keys to Razorpay webhook handler while staying under $150/mo budget.
            </div>
          </div>
        </div>

        <div className="relative z-10 text-[11px] text-slate-500 font-light">
          Designed for early-stage founders, lean engineers, and advisors.
        </div>
      </div>

      {/* Right Clean Auth Panel (6 cols) */}
      <div className="lg:col-span-6 flex items-center justify-center p-8 md:p-14 bg-slate-950">
        <div className="w-full max-w-md space-y-7">
          <div className="text-center space-y-1.5">
            <h2 className="font-editorial text-3xl text-slate-100 font-normal">
              {mode === 'login' ? 'Welcome back' : 'Create your space'}
            </h2>
            <p className="text-xs text-slate-400 font-light">
              Your startup, your memory bank, your team.
            </p>
          </div>

          {/* 1-Click Judge Demo Personas */}
          <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800/90 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase tracking-[0.14em] text-indigo-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Instant Demo · FinPulse AI
              </span>
              <span className="text-[10px] text-emerald-400">Pre-seeded Memory</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { key: 'admin', label: 'Founder', role: 'Admin' },
                { key: 'editor', label: 'Engineer', role: 'Editor' },
                { key: 'viewer', label: 'Advisor', role: 'Viewer' }
              ].map((p) => (
                <button
                  key={p.key}
                  onClick={() => handleDemoSeed(p.key)}
                  disabled={demoLoading !== null}
                  className="py-2.5 px-3 rounded-xl bg-slate-950/90 border border-slate-800 hover:border-indigo-400/50 transition text-left space-y-0.5 disabled:opacity-50"
                >
                  <div className="text-xs text-slate-200 flex items-center justify-between">
                    {p.label}
                    {demoLoading === p.key && <Loader2 className="w-3 h-3 animate-spin text-indigo-400" />}
                  </div>
                  <div className="text-[10px] text-slate-500">{p.role}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Pill Toggle */}
          <div className="flex bg-slate-900/80 p-1 rounded-full border border-slate-800">
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2 text-xs rounded-full transition ${mode === 'login' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Sign in
            </button>
            <button
              onClick={() => { setMode('register'); setError(''); }}
              className={`flex-1 py-2 text-xs rounded-full transition ${mode === 'register' ? 'bg-slate-800 text-slate-100' : 'text-slate-400 hover:text-slate-200'}`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-[11px] text-slate-400 mb-1.5">Full name</label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Adithya Kumar"
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-sm text-slate-100 placeholder-slate-600 focus:border-indigo-500/60 focus:outline-none"
                />
              </div>
            )}
            <div>
              <label className="block text-[11px] text-slate-400 mb-1.5">Email address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="founder@startup.com"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-sm text-slate-100 placeholder-slate-600 focus:border-indigo-500/60 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1.5">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-900/70 border border-slate-800 text-sm text-slate-100 placeholder-slate-600 focus:border-indigo-500/60 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-full bg-indigo-500/90 hover:bg-indigo-500 text-white text-xs font-medium flex items-center justify-center gap-2 transition disabled:opacity-50"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {mode === 'login' ? 'Continue' : 'Create account'}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
