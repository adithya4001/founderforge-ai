import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api/client';
import { HeroAtmosphereBanner, ReadinessRing, MemorySparkline } from './VisualGraphics';
import { Brain, Users, Sparkles, Shield, ArrowUpRight, Layers } from 'lucide-react';

export default function HomeOverview({ workspace, onNavigate }) {
  const [memories, setMemories] = useState([]);
  const [artifacts, setArtifacts] = useState([]);

  useEffect(() => {
    if (!workspace) return;
    apiRequest(`/api/mentor/${workspace.id}/memories`)
      .then((d) => setMemories(d.memories || []))
      .catch(() => {});
    apiRequest(`/api/subagents/${workspace.id}/artifacts`)
      .then((d) => setArtifacts(d.artifacts || []))
      .catch(() => {});
  }, [workspace?.id]);

  const latestScore = artifacts.find((a) => a.score !== null && a.score !== undefined)?.score ?? 86;

  return (
    <div className="h-full overflow-y-auto px-6 md:px-10 py-8 space-y-8 max-w-6xl mx-auto">
      {/* Hero Banner with Constellation Artwork */}
      <HeroAtmosphereBanner
        startupName={workspace.startup_name}
        companyType={workspace.company_type}
        mission={workspace.mission || workspace.company_context}
        onStartChat={() => onNavigate('mentor')}
        onOpenCompare={() => onNavigate('memory')}
      />

      {/* Snapshot Metric Cards (inspired by 01:56 & 02:30) */}
      <div className="grid md:grid-cols-3 gap-5">
        {/* Card 1: Market Readiness Ring */}
        <div
          onClick={() => onNavigate('subagents')}
          className="cursor-pointer group p-6 rounded-3xl bg-slate-900/55 border border-slate-800/80 hover:border-indigo-500/40 transition flex items-center justify-between gap-4"
        >
          <div className="space-y-1.5">
            <div className="text-[10px] uppercase tracking-[0.16em] text-slate-400">Product Capability</div>
            <div className="font-editorial text-xl text-slate-100">Market Readiness</div>
            <p className="text-xs text-slate-400 font-light">
              {artifacts.length} generated sub-agent deliverables
            </p>
            <span className="inline-flex items-center gap-1 text-[11px] text-indigo-300 pt-1 group-hover:translate-x-0.5 transition">
              Open Sub-Agents <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
          <ReadinessRing score={latestScore} label="Score" />
        </div>

        {/* Card 2: Hindsight Memory Sparkline */}
        <div
          onClick={() => onNavigate('memory')}
          className="cursor-pointer group p-6 rounded-3xl bg-slate-900/55 border border-slate-800/80 hover:border-emerald-500/40 transition flex flex-col justify-between space-y-3"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-slate-400">Hindsight Cloud</div>
              <div className="font-editorial text-xl text-slate-100">Isolated Memory Bank</div>
            </div>
            <Brain className="w-4 h-4 text-emerald-400/80" />
          </div>
          <MemorySparkline count={memories.length} />
          <div className="text-[10px] font-mono text-slate-500 truncate">
            bank_id: {workspace.bank_id}
          </div>
        </div>

        {/* Card 3: Team & IAM Roster */}
        <div
          onClick={() => onNavigate('iam')}
          className="cursor-pointer group p-6 rounded-3xl bg-slate-900/55 border border-slate-800/80 hover:border-indigo-500/40 transition flex flex-col justify-between space-y-3"
        >
          <div className="flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-slate-400">Access Control</div>
              <div className="font-editorial text-xl text-slate-100">Team Directory</div>
            </div>
            <Users className="w-4 h-4 text-indigo-300/80" />
          </div>
          <div className="flex items-center -space-x-2 py-1">
            {(workspace.members || []).slice(0, 5).map((m, i) => (
              <div
                key={i}
                title={`${m.member_name || m.user_email} (${m.role})`}
                className="w-9 h-9 rounded-full bg-slate-800 border-2 border-slate-950 flex items-center justify-center text-xs text-indigo-200 font-medium"
              >
                {(m.member_name || m.user_email || '?')[0].toUpperCase()}
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-xs text-slate-400 font-light">
            <span>{(workspace.members || []).length} active members</span>
            <span className="text-indigo-300 inline-flex items-center gap-1">
              Manage IAM <ArrowUpRight className="w-3 h-3" />
            </span>
          </div>
        </div>
      </div>

      {/* Vision & Stack Calm Summary Row */}
      <div className="grid md:grid-cols-2 gap-5">
        <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800/70 space-y-2.5">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-indigo-300/90">
            <Sparkles className="w-3.5 h-3.5" /> Company Vision
          </div>
          <p className="text-sm text-slate-300 font-light leading-relaxed">
            {workspace.vision || 'Define your 5-year vision in IAM & Vault so the agent aligns every architectural trade-off.'}
          </p>
        </div>

        <div className="p-6 rounded-3xl bg-slate-900/40 border border-slate-800/70 space-y-2.5">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-emerald-300/90">
            <Layers className="w-3.5 h-3.5" /> Approved Tech Stack & Constraints
          </div>
          <p className="text-sm text-slate-300 font-light leading-relaxed">
            {workspace.tech_stack || 'No stack locked yet.'}
          </p>
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 pt-1">
            <Shield className="w-3.5 h-3.5 text-emerald-400/70" />
            Zero-leak isolation active · Role: {workspace.role}
          </div>
        </div>
      </div>
    </div>
  );
}
