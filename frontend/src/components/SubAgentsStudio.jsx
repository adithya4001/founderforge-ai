import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  FileText, Presentation, Mic, TrendingUp, Loader2, Download, Brain, Sparkles
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { ReadinessRing } from './VisualGraphics';

const AGENTS = [
  {
    id: 'market_predictor',
    name: 'Market Predictor',
    desc: 'VC readiness score, ICP fit, moat & launch risks.',
    icon: TrendingUp,
    accent: 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25',
  },
  {
    id: 'ppt',
    name: 'Investor Deck',
    desc: '10-slide blueprint grounded in what you built.',
    icon: Presentation,
    accent: 'text-indigo-300 bg-indigo-500/10 border-indigo-500/25',
  },
  {
    id: 'report',
    name: 'Technical Report',
    desc: 'Architecture, milestones & executive summary.',
    icon: FileText,
    accent: 'text-sky-300 bg-sky-500/10 border-sky-500/25',
  },
  {
    id: 'demo_guide',
    name: 'Demo & Q&A Coach',
    desc: '2-minute pitch script & tough judge answers.',
    icon: Mic,
    accent: 'text-amber-300 bg-amber-500/10 border-amber-500/25',
  },
];

export default function SubAgentsStudio({ workspace }) {
  const [selectedAgent, setSelectedAgent] = useState('market_predictor');
  const [customInstructions, setCustomInstructions] = useState('');
  const [timeMode, setTimeMode] = useState('deep');
  const [loading, setLoading] = useState(false);
  const [activeArtifact, setActiveArtifact] = useState(null);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  const loadArtifacts = () => {
    apiRequest(`/api/subagents/${workspace.id}/artifacts`)
      .then((d) => {
        setHistory(d.artifacts || []);
        if (d.artifacts?.length && !activeArtifact) {
          setActiveArtifact(d.artifacts[0]);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    setActiveArtifact(null);
    loadArtifacts();
  }, [workspace?.id]);

  const handleRun = async () => {
    setError('');
    setLoading(true);
    try {
      const res = await apiRequest('/api/subagents/run', {
        method: 'POST',
        body: {
          workspace_id: workspace.id,
          agent_type: selectedAgent,
          custom_instructions: customInstructions,
          time_mode: timeMode,
        },
      });
      setActiveArtifact(res);
      loadArtifacts();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadMd = () => {
    if (!activeArtifact) return;
    const blob = new Blob([activeArtifact.content], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeArtifact.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full overflow-y-auto px-6 md:px-10 py-8 max-w-6xl mx-auto space-y-7">
      <div className="space-y-1.5">
        <div className="text-[10px] uppercase tracking-[0.18em] text-indigo-300/80">Post-Build Intelligence</div>
        <h1 className="font-editorial text-4xl text-slate-100 font-normal">Sub-agents studio.</h1>
        <p className="text-xs text-slate-400 font-light">
          Every sub-agent pulls directly from Hindsight bank <code className="text-indigo-300">{workspace.bank_id}</code> — zero re-explaining.
        </p>
      </div>

      {/* 4 Clean Agent Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {AGENTS.map((ag) => {
          const active = selectedAgent === ag.id;
          return (
            <button
              key={ag.id}
              onClick={() => setSelectedAgent(ag.id)}
              className={`p-5 rounded-3xl border text-left transition space-y-3 ${
                active
                  ? 'bg-slate-900/90 border-indigo-400/50 shadow-lg shadow-indigo-950/30'
                  : 'bg-slate-900/40 border-slate-800/80 hover:border-slate-700'
              }`}
            >
              <div className={`w-9 h-9 rounded-2xl border flex items-center justify-center ${ag.accent}`}>
                <ag.icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-sm text-slate-100">{ag.name}</div>
                <div className="text-[11px] text-slate-400 font-light mt-1 leading-relaxed">{ag.desc}</div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Run Pill Bar */}
      <div className="p-2.5 rounded-full bg-slate-900/80 border border-slate-800 flex flex-col md:flex-row gap-2 items-center">
        <input
          value={customInstructions}
          onChange={(e) => setCustomInstructions(e.target.value)}
          placeholder="Optional focus (e.g. 'Tailor for FinTech Seed VCs')..."
          className="flex-1 w-full px-4 py-1.5 bg-transparent text-xs text-slate-100 placeholder-slate-500 focus:outline-none font-light"
        />
        <select
          value={timeMode}
          onChange={(e) => setTimeMode(e.target.value)}
          className="px-3 py-1.5 rounded-full bg-slate-950 border border-slate-800 text-xs text-slate-300 focus:outline-none"
        >
          <option value="deep">Comprehensive</option>
          <option value="sprint">Concise Sprint</option>
        </select>
        <button
          onClick={handleRun}
          disabled={loading}
          className="w-full md:w-auto px-5 py-2 rounded-full bg-indigo-500/90 hover:bg-indigo-500 text-white text-xs flex items-center justify-center gap-2 transition disabled:opacity-50"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          Generate
        </button>
      </div>

      {error && <div className="p-3 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs">{error}</div>}

      <div className="grid lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 bg-slate-900/50 border border-slate-800/80 rounded-3xl p-7 min-h-[340px]">
          {activeArtifact ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-800/70">
                <div>
                  <h3 className="font-editorial text-2xl text-slate-100">{activeArtifact.title}</h3>
                  <div className="text-[11px] text-indigo-300/80 flex items-center gap-1.5 mt-1 font-light">
                    <Brain className="w-3.5 h-3.5" />
                    Grounded in {activeArtifact.recalled_memories?.length || 0} Hindsight memories
                  </div>
                </div>
                <button
                  onClick={handleDownloadMd}
                  className="px-4 py-1.5 rounded-full bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" /> Export .md
                </button>
              </div>

              {activeArtifact.score !== null && activeArtifact.score !== undefined && (
                <div className="p-5 rounded-3xl bg-slate-950/70 border border-emerald-500/25 flex items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-[10px] uppercase tracking-[0.16em] text-emerald-300/90">
                      Predicted Market Capability
                    </div>
                    <div className="font-editorial text-xl text-slate-100">
                      Launch Readiness Assessment
                    </div>
                    <div className="text-xs text-slate-400 font-light">
                      Evaluated from stored vision, tech stack & build maturity.
                    </div>
                  </div>
                  <ReadinessRing score={activeArtifact.score} label="Score" />
                </div>
              )}

              <div className="markdown-body">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{activeArtifact.content}</ReactMarkdown>
              </div>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs font-light py-16">
              Choose a sub-agent above and click Generate.
            </div>
          )}
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 rounded-3xl p-5 space-y-3 h-fit">
          <div className="text-[10px] uppercase tracking-[0.16em] text-slate-400">Saved Deliverables</div>
          {history.length === 0 ? (
            <div className="text-xs text-slate-500 font-light">No deliverables yet.</div>
          ) : (
            <div className="space-y-2">
              {history.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveArtifact(item)}
                  className={`w-full text-left p-3 rounded-2xl border text-xs transition ${
                    activeArtifact?.id === item.id
                      ? 'bg-indigo-500/15 border-indigo-500/35 text-slate-100'
                      : 'bg-slate-950/50 border-slate-800/70 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <div className="truncate">{item.title}</div>
                  <div className="text-[10px] text-slate-500 mt-0.5 capitalize">{item.agent_type.replace('_', ' ')}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
