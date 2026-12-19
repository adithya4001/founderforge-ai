import React from 'react';
import {
  Home, MessageSquare, Sparkles, Brain, Shield, Plus, LogOut, ChevronDown
} from 'lucide-react';

export default function Sidebar({
  user,
  workspaces,
  activeWorkspace,
  onSelectWorkspace,
  onOpenNewWorkspace,
  activeTab,
  onSelectTab,
  onLogout,
  hindsightConnected,
}) {
  const navItems = [
    { id: 'home', label: 'Overview', icon: Home },
    { id: 'mentor', label: 'Chat with mentor', icon: MessageSquare },
    { id: 'subagents', label: 'Sub-agents studio', icon: Sparkles },
    { id: 'memory', label: 'Memory & compare', icon: Brain },
    { id: 'iam', label: 'Team & vault', icon: Shield },
  ];

  return (
    <aside className="w-60 bg-slate-950 border-r border-slate-800/70 flex flex-col h-screen shrink-0">
      {/* Minimal Brand Header */}
      <div className="px-5 py-5 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-full bg-indigo-500/20 border border-indigo-400/35 flex items-center justify-center text-indigo-300 text-xs font-medium">
          FF
        </div>
        <div>
          <div className="text-sm text-slate-100 tracking-tight leading-none">FounderForge</div>
          <div className="text-[10px] text-slate-500 mt-1 flex items-center gap-1.5">
            <span className={`w-1.5 h-1.5 rounded-full ${hindsightConnected ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
            {hindsightConnected ? 'Hindsight live' : 'Local bank'}
          </div>
        </div>
      </div>

      {/* Workspace Selector */}
      <div className="px-4 pb-4 space-y-2">
        <div className="text-[10px] uppercase tracking-[0.16em] text-slate-500 px-1">
          Startup Companion
        </div>
        {workspaces.length > 0 && (
          <div className="relative">
            <select
              value={activeWorkspace?.id || ''}
              onChange={(e) => onSelectWorkspace(e.target.value)}
              className="w-full appearance-none bg-slate-900/80 border border-slate-800 rounded-xl px-3 py-2 pr-8 text-xs text-slate-200 focus:border-indigo-500/60 focus:outline-none"
            >
              {workspaces.map((ws) => (
                <option key={ws.id} value={ws.id}>
                  {ws.startup_name}
                </option>
              ))}
            </select>
            <ChevronDown className="w-3.5 h-3.5 text-slate-500 absolute right-2.5 top-2.5 pointer-events-none" />
          </div>
        )}

        <button
          onClick={onOpenNewWorkspace}
          className="w-full py-1.5 px-3 rounded-full border border-slate-800 hover:border-indigo-500/40 bg-slate-900/40 hover:bg-slate-900 text-slate-300 text-[11px] flex items-center justify-center gap-1.5 transition"
        >
          <Plus className="w-3 h-3" /> New workspace
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onSelectTab(item.id)}
              disabled={!activeWorkspace}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition disabled:opacity-40 ${
                active
                  ? 'bg-indigo-500/15 text-indigo-200 border border-indigo-500/25'
                  : 'text-slate-400 hover:bg-slate-900/70 hover:text-slate-200 border border-transparent'
              }`}
            >
              <item.icon className={`w-4 h-4 shrink-0 ${active ? 'text-indigo-300' : 'text-slate-500'}`} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Subtle User Pill Footer */}
      <div className="p-4 border-t border-slate-800/70 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-[11px] text-emerald-300 shrink-0">
            {(user?.full_name || user?.email || 'U')[0].toUpperCase()}
          </div>
          <div className="min-w-0">
            <div className="text-xs text-slate-200 truncate">{user?.full_name}</div>
            <div className="text-[10px] text-slate-500 truncate capitalize">
              {activeWorkspace ? activeWorkspace.role : 'Member'}
            </div>
          </div>
        </div>
        <button
          onClick={onLogout}
          title="Sign out"
          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-slate-900 transition"
        >
          <LogOut className="w-3.5 h-3.5" />
        </button>
      </div>
    </aside>
  );
}
