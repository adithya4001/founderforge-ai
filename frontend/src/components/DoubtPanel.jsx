import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { HelpCircle, Send, ArrowLeftCircle, Loader2, X, Brain } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function DoubtPanel({ workspace, sessionId, sessionTitle, onApplySuggestedPrompt, onClose }) {
  const [messages, setMessages] = useState([]);
  const [doubt, setDoubt] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!workspace || !sessionId) return;
    setMessages([]);
    apiRequest(`/api/mentor/${workspace.id}/history/doubt?session_id=${encodeURIComponent(sessionId)}`)
      .then((d) => setMessages(d.messages || []))
      .catch(() => {});
  }, [workspace?.id, sessionId]);

  const handleAsk = async (e) => {
    e.preventDefault();
    if (!doubt.trim() || loading) return;
    const text = doubt.trim();
    setDoubt('');
    setMessages((prev) => [...prev, { role: 'user', content: text }]);
    setLoading(true);
    try {
      const res = await apiRequest('/api/mentor/doubt', {
        method: 'POST',
        body: { workspace_id: workspace.id, session_id: sessionId, doubt: text },
      });
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: res.response,
          suggested_prompt: res.suggested_prompt,
          recalled_memories: res.recalled_memories,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [...prev, { role: 'assistant', content: `Error: ${err.message}` }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-80 xl:w-96 border-l border-slate-800/70 bg-slate-950/95 flex flex-col h-full shrink-0">
      <div className="px-4 py-3.5 border-b border-slate-800/70 flex items-center justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <HelpCircle className="w-4 h-4 text-emerald-400/90 shrink-0" />
          <div className="min-w-0">
            <div className="text-xs text-slate-100 truncate">Doubt Coach</div>
            <div className="text-[10px] text-slate-500 truncate">{sessionTitle || 'Active thread'}</div>
          </div>
        </div>
        <button onClick={onClose} className="text-slate-500 hover:text-slate-200 p-1">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 && (
          <div className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800/80 text-xs text-slate-400 font-light leading-relaxed space-y-1.5">
            <div className="font-editorial text-base text-slate-200">Clear a doubt quietly.</div>
            <p>Ask side questions here without cluttering your main build thread. I'll suggest a sharper prompt when you're ready.</p>
          </div>
        )}

        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`p-3.5 rounded-2xl text-xs ${
              m.role === 'user'
                ? 'bg-emerald-500/15 border border-emerald-500/25 text-emerald-100 ml-6 font-light'
                : 'bg-slate-900/60 border border-slate-800/80 text-slate-200'
            }`}
          >
            {m.role === 'assistant' ? (
              <>
                {m.recalled_memories?.length > 0 && (
                  <div className="mb-2 flex items-center gap-1 text-[10px] text-indigo-300/80">
                    <Brain className="w-3 h-3" /> {m.recalled_memories.length} memories recalled
                  </div>
                )}
                <div className="markdown-body">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{m.content}</ReactMarkdown>
                </div>
                {m.suggested_prompt && (
                  <button
                    onClick={() => onApplySuggestedPrompt(m.suggested_prompt)}
                    className="mt-3 w-full py-2 px-3 rounded-full bg-indigo-500/90 hover:bg-indigo-500 text-white text-[11px] flex items-center justify-center gap-1.5 transition"
                  >
                    <ArrowLeftCircle className="w-3.5 h-3.5" />
                    Send to Main Mentor
                  </button>
                )}
              </>
            ) : (
              <div>{m.content}</div>
            )}
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-400 font-light px-1">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" /> Consulting memory...
          </div>
        )}
      </div>

      <form onSubmit={handleAsk} className="p-3 border-t border-slate-800/70 flex gap-2">
        <input
          value={doubt}
          onChange={(e) => setDoubt(e.target.value)}
          placeholder="Ask a quick doubt..."
          className="flex-1 px-3.5 py-2 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:border-emerald-500/50 focus:outline-none font-light"
        />
        <button
          type="submit"
          disabled={loading}
          className="w-8 h-8 rounded-full bg-emerald-500/85 hover:bg-emerald-500 text-white flex items-center justify-center disabled:opacity-40 shrink-0"
        >
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </div>
  );
}
