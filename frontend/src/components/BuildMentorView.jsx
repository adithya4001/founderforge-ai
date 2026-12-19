import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Send, Zap, GraduationCap, Brain, AlertTriangle, HelpCircle, Lock, Loader2,
  ChevronDown, ChevronUp, Plus, Trash2
} from 'lucide-react';
import { apiRequest } from '../api/client';
import DoubtPanel from './DoubtPanel';

const SUGGESTION_CHIPS = [
  "Design our MVP architecture step-by-step",
  "Write & explain our webhook handler line-by-line",
  "Evaluate a new feature against our startup vision",
];

export default function BuildMentorView({ workspace }) {
  const [sessions, setSessions] = useState([]);
  const [activeSessionId, setActiveSessionId] = useState('');
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState('');
  const [timeMode, setTimeMode] = useState('deep');
  const [useMemory, setUseMemory] = useState(true);
  const [actionType, setActionType] = useState('guide');
  const [loading, setLoading] = useState(false);
  const [showDoubt, setShowDoubt] = useState(false);
  const [expandedMem, setExpandedMem] = useState({});
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  const isViewer = workspace?.role === 'viewer';
  const activeSession = sessions.find((s) => s.id === activeSessionId) || null;

  const loadSessions = async (preferId = null) => {
    if (!workspace) return;
    try {
      const data = await apiRequest(`/api/mentor/${workspace.id}/sessions`);
      const list = data.sessions || [];
      setSessions(list);
      if (preferId && list.some((s) => s.id === preferId)) {
        setActiveSessionId(preferId);
      } else if (list.length > 0 && !list.some((s) => s.id === activeSessionId)) {
        setActiveSessionId(list[0].id);
      }
    } catch {}
  };

  useEffect(() => {
    setActiveSessionId('');
    setMessages([]);
    setError('');
    loadSessions();
  }, [workspace?.id]);

  useEffect(() => {
    if (!workspace || !activeSessionId) return;
    setError('');
    setExpandedMem({});
    apiRequest(`/api/mentor/${workspace.id}/history/build?session_id=${encodeURIComponent(activeSessionId)}`)
      .then((d) => setMessages(d.messages || []))
      .catch(() => {});
  }, [workspace?.id, activeSessionId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleNewChat = async () => {
    if (isViewer) return;
    try {
      const res = await apiRequest('/api/mentor/sessions', {
        method: 'POST',
        body: { workspace_id: workspace.id, title: 'New Project Chat' },
      });
      await loadSessions(res.session.id);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleDeleteChat = async (e, sessId) => {
    e.stopPropagation();
    if (isViewer) return;
    try {
      await apiRequest(`/api/mentor/${workspace.id}/sessions/${sessId}`, { method: 'DELETE' });
      await loadSessions();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSend = async (e) => {
    e?.preventDefault();
    if (!prompt.trim() || loading || isViewer || !activeSessionId) return;
    setError('');
    const text = prompt.trim();
    setPrompt('');
    setMessages((prev) => [...prev, { role: 'user', content: text, time_mode: timeMode, use_memory: useMemory }]);
    setLoading(true);

    try {
      const res = await apiRequest('/api/mentor/build', {
        method: 'POST',
        body: {
          workspace_id: workspace.id,
          session_id: activeSessionId,
          prompt: text,
          time_mode: timeMode,
          use_memory: useMemory,
          action_type: actionType,
        },
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.response,
          recalled_memories: res.recalled_memories || [],
          use_memory: res.use_memory,
          time_mode: res.time_mode,
        },
      ]);
      loadSessions(activeSessionId);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex h-full overflow-hidden bg-slate-950">
      {/* Left Conversations Column (inspired by 01:06 YOUR CONVERSATIONS) */}
      <div className="w-56 border-r border-slate-800/70 bg-slate-950/80 flex flex-col h-full shrink-0">
        <div className="p-4">
          <button
            onClick={handleNewChat}
            disabled={isViewer}
            className="w-full py-2 px-4 rounded-full border border-slate-700/80 hover:border-indigo-400/50 bg-slate-900/60 hover:bg-slate-900 text-slate-200 text-xs flex items-center justify-center gap-1.5 transition disabled:opacity-40"
          >
            <Plus className="w-3.5 h-3.5" /> New chat
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-3 space-y-1">
          <div className="text-[10px] uppercase tracking-[0.16em] text-slate-500 px-2 pb-1.5">
            Your Conversations
          </div>
          {sessions.map((s) => {
            const active = s.id === activeSessionId;
            return (
              <div
                key={s.id}
                onClick={() => setActiveSessionId(s.id)}
                className={`group flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs cursor-pointer transition ${
                  active
                    ? 'bg-slate-900 text-slate-100 border border-slate-800'
                    : 'text-slate-400 hover:bg-slate-900/50 hover:text-slate-200 border border-transparent'
                }`}
              >
                <span className="truncate font-light">{s.title}</span>
                {!isViewer && sessions.length > 1 && (
                  <button
                    onClick={(e) => handleDeleteChat(e, s.id)}
                    className="opacity-0 group-hover:opacity-100 text-slate-500 hover:text-rose-400 transition"
                    title="Delete chat"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Center Minimal Chat Canvas */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Subtle Top Context Bar */}
        <header className="px-6 py-3 border-b border-slate-800/60 flex flex-wrap items-center justify-between gap-2 bg-slate-950/90">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span className="text-slate-200">{workspace.startup_name} assistant</span>
            <span className="text-slate-600">·</span>
            <span className="truncate max-w-[200px] text-slate-500">{activeSession?.title}</span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex bg-slate-900/90 p-0.5 rounded-full border border-slate-800 text-[11px]">
              <button
                onClick={() => setTimeMode('sprint')}
                className={`px-3 py-1 rounded-full flex items-center gap-1 transition ${
                  timeMode === 'sprint' ? 'bg-amber-500/20 text-amber-200' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Zap className="w-3 h-3" /> Sprint
              </button>
              <button
                onClick={() => setTimeMode('deep')}
                className={`px-3 py-1 rounded-full flex items-center gap-1 transition ${
                  timeMode === 'deep' ? 'bg-indigo-500/20 text-indigo-200' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <GraduationCap className="w-3 h-3" /> Deep build
              </button>
            </div>

            <button
              onClick={() => setUseMemory(!useMemory)}
              className={`px-3 py-1.5 rounded-full text-[11px] border flex items-center gap-1.5 transition ${
                useMemory
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              {useMemory ? <Brain className="w-3 h-3" /> : <AlertTriangle className="w-3 h-3" />}
              {useMemory ? 'Hindsight on' : 'Stateless'}
            </button>

            <button
              onClick={() => setShowDoubt(!showDoubt)}
              className={`px-3 py-1.5 rounded-full text-[11px] border flex items-center gap-1.5 transition ${
                showDoubt
                  ? 'bg-indigo-500/15 border-indigo-500/35 text-indigo-200'
                  : 'bg-slate-900 border-slate-800 text-slate-300 hover:text-white'
              }`}
            >
              <HelpCircle className="w-3 h-3" /> Doubt coach
            </button>
          </div>
        </header>

        {isViewer && (
          <div className="px-6 py-2 bg-amber-500/10 border-b border-amber-500/20 text-amber-200/90 text-xs flex items-center gap-2 font-light">
            <Lock className="w-3.5 h-3.5 shrink-0 text-amber-400" />
            Read-only Viewer access — you can inspect threads and ask the Doubt Coach.
          </div>
        )}

        {/* Messages or Calm Editorial Empty State */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center max-w-2xl mx-auto text-center space-y-6">
              <div className="space-y-2">
                <h1 className="font-editorial text-4xl text-slate-100 font-normal">
                  What's on your mind today?
                </h1>
                <p className="text-xs text-slate-400 font-light">
                  Ask about architecture, code, your {workspace.company_type || 'startup'} roadmap, or a safer next step.
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTION_CHIPS.map((chip, i) => (
                  <button
                    key={i}
                    disabled={isViewer}
                    onClick={() => setPrompt(chip)}
                    className="px-4 py-2 rounded-full bg-slate-900/70 hover:bg-slate-900 border border-slate-800 hover:border-indigo-500/40 text-xs text-slate-300 font-light transition disabled:opacity-40"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="max-w-3xl mx-auto space-y-5">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}>
                  <div
                    className={`rounded-3xl px-5 py-4 ${
                      m.role === 'user'
                        ? 'bg-indigo-500/20 border border-indigo-400/30 text-slate-100 text-[13.5px] max-w-xl'
                        : 'bg-slate-900/55 border border-slate-800/80 text-slate-200 w-full'
                    }`}
                  >
                    {m.role === 'assistant' && (
                      <div className="flex items-center justify-between gap-2 mb-3 pb-2 border-b border-slate-800/60">
                        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.12em]">
                          <span className={m.use_memory ? 'text-emerald-400' : 'text-rose-400'}>
                            {m.use_memory ? 'Hindsight Memory' : 'Stateless'}
                          </span>
                          <span className="text-slate-600">·</span>
                          <span className="text-slate-400">{m.time_mode || 'deep'}</span>
                        </div>

                        {m.recalled_memories?.length > 0 && (
                          <button
                            onClick={() => setExpandedMem((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                            className="text-[11px] text-indigo-300/90 hover:text-indigo-200 flex items-center gap-1"
                          >
                            <Brain className="w-3 h-3" />
                            {m.recalled_memories.length} recalled
                            {expandedMem[idx] ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                          </button>
                        )}
                      </div>
                    )}

                    {m.role === 'assistant' && expandedMem[idx] && m.recalled_memories?.length > 0 && (
                      <div className="mb-3.5 p-3 rounded-2xl bg-slate-950/70 border border-indigo-500/20 space-y-1.5">
                        <div className="text-[10px] uppercase tracking-[0.14em] text-indigo-300/80">
                          Retrieved from {workspace.bank_id}
                        </div>
                        {m.recalled_memories.map((mem, mi) => (
                          <div key={mi} className="text-[11px] text-slate-400 font-light leading-relaxed">
                            • {mem.text}
                          </div>
                        ))}
                      </div>
                    )}

                    {m.role === 'assistant' ? (
                      <div className="markdown-body">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                      </div>
                    ) : (
                      <div className="font-light">{m.content}</div>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-slate-400 px-2 font-light">
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                  Thinking with Hindsight memory...
                </div>
              )}

              {error && (
                <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs">
                  {error}
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          )}
        </div>

        {/* Floating Pill Composer (inspired by 01:06) */}
        <form onSubmit={handleSend} className="px-6 pb-5 pt-2">
          <div className="max-w-3xl mx-auto space-y-2.5">
            <div className="flex items-center gap-1.5 flex-wrap px-1">
              {[
                { id: 'guide', label: 'Architecture' },
                { id: 'code_explain', label: 'Code + Explain' },
                { id: 'modify_vision', label: 'Propose Change' },
                { id: 'skill_check', label: 'Skill Check' },
              ].map((a) => (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => setActionType(a.id)}
                  className={`px-3 py-1 rounded-full text-[11px] transition ${
                    actionType === a.id
                      ? 'bg-indigo-500/20 text-indigo-200 border border-indigo-500/35'
                      : 'text-slate-500 hover:text-slate-300 border border-transparent'
                  }`}
                >
                  {a.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 p-2 pl-5 rounded-full bg-slate-900/90 border border-slate-800 focus-within:border-indigo-500/50 shadow-xl">
              <input
                value={prompt}
                disabled={isViewer}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={
                  isViewer
                    ? 'Viewer role (read-only)...'
                    : `Ask ${workspace.startup_name} mentor anything...`
                }
                className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none disabled:opacity-50 font-light"
              />
              <button
                type="submit"
                disabled={loading || isViewer || !prompt.trim()}
                className="w-9 h-9 rounded-full bg-indigo-500/90 hover:bg-indigo-500 text-white flex items-center justify-center transition disabled:opacity-40 shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Per-Chat Doubt Coach Slide-Over */}
      {showDoubt && activeSessionId && (
        <DoubtPanel
          workspace={workspace}
          sessionId={activeSessionId}
          sessionTitle={activeSession?.title}
          onClose={() => setShowDoubt(false)}
          onApplySuggestedPrompt={(suggested) => setPrompt(suggested)}
        />
      )}
    </div>
  );
}
