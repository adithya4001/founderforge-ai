import React, { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Split, Plus, Loader2, CheckCircle2, Database } from 'lucide-react';
import { apiRequest } from '../api/client';
import { MemorySparkline } from './VisualGraphics';

export default function MemoryInspectorView({ workspace }) {
  const [memories, setMemories] = useState([]);
  const [comparePrompt, setComparePrompt] = useState(
    'How should we design our backend security and database architecture?'
  );
  const [compareResult, setCompareResult] = useState(null);
  const [comparing, setComparing] = useState(false);

  const [newMem, setNewMem] = useState('');
  const [category, setCategory] = useState('decision');
  const [savingMem, setSavingMem] = useState(false);

  const canEdit = workspace?.role === 'admin' || workspace?.role === 'editor';

  const loadMemories = () => {
    apiRequest(`/api/mentor/${workspace.id}/memories`)
      .then((d) => setMemories(d.memories || []))
      .catch(() => {});
  };

  useEffect(() => {
    setCompareResult(null);
    loadMemories();
  }, [workspace?.id]);

  const handleCompare = async () => {
    if (!comparePrompt.trim()) return;
    setComparing(true);
    try {
      const res = await apiRequest('/api/mentor/compare', {
        method: 'POST',
        body: { workspace_id: workspace.id, prompt: comparePrompt, time_mode: 'sprint' },
      });
      setCompareResult(res);
      loadMemories();
    } catch (err) {
      alert(err.message);
    } finally {
      setComparing(false);
    }
  };

  const handleAddMemory = async (e) => {
    e.preventDefault();
    if (!newMem.trim()) return;
    setSavingMem(true);
    try {
      await apiRequest('/api/mentor/memories', {
        method: 'POST',
        body: { workspace_id: workspace.id, category, content: newMem },
      });
      setNewMem('');
      loadMemories();
    } catch (err) {
      alert(err.message);
    } finally {
      setSavingMem(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto px-6 md:px-10 py-8 max-w-6xl mx-auto space-y-7">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div className="space-y-1">
          <div className="text-[10px] uppercase tracking-[0.18em] text-indigo-300/80">Hindsight Memory Insights</div>
          <h1 className="font-editorial text-4xl text-slate-100 font-normal">Memory & compare lab.</h1>
        </div>
        <span className="text-[11px] font-mono px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-indigo-300">
          {workspace.bank_id}
        </span>
      </div>

      {/* Side-by-Side Comparison Card */}
      <section className="bg-slate-900/50 border border-slate-800/80 rounded-3xl p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="font-editorial text-2xl text-slate-100">Stateless AI vs. Hindsight Memory</h2>
          <p className="text-xs text-slate-400 font-light">
            Run the exact same prompt side-by-side to see how persistent memory elevates generic advice into tailored engineering.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            value={comparePrompt}
            onChange={(e) => setComparePrompt(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-full bg-slate-950/90 border border-slate-800 text-xs text-slate-100 focus:border-indigo-500/50 focus:outline-none font-light"
          />
          <button
            onClick={handleCompare}
            disabled={comparing}
            className="px-5 py-2.5 rounded-full bg-indigo-500/90 hover:bg-indigo-500 text-white text-xs flex items-center justify-center gap-2 transition disabled:opacity-50"
          >
            {comparing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Split className="w-3.5 h-3.5" />}
            Compare live
          </button>
        </div>

        {compareResult && (
          <div className="grid md:grid-cols-2 gap-5 pt-2">
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-rose-500/25 space-y-2.5">
              <div className="text-[10px] uppercase tracking-[0.16em] text-rose-300">
                Without Memory (Stateless)
              </div>
              <div className="markdown-body max-h-96 overflow-y-auto pr-1">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{compareResult.stateless.response}</ReactMarkdown>
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950/80 border border-emerald-500/30 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="text-[10px] uppercase tracking-[0.16em] text-emerald-300">
                  With Hindsight Cloud Memory
                </div>
                <span className="text-[10px] text-indigo-300 font-mono">
                  {compareResult.hindsight.recalled_memories?.length || 0} recalled
                </span>
              </div>
              <div className="markdown-body max-h-96 overflow-y-auto pr-1">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{compareResult.hindsight.response}</ReactMarkdown>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Lock Memory + Timeline */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-slate-900/50 border border-slate-800/80 rounded-3xl p-6 space-y-4 h-fit">
          <div>
            <h3 className="font-editorial text-xl text-slate-100">Lock new memory</h3>
            <p className="text-xs text-slate-400 font-light mt-1">
              Store a decision, constraint, or milestone into your isolated Hindsight bank.
            </p>
          </div>
          <MemorySparkline count={memories.length} />
          <form onSubmit={handleAddMemory} className="space-y-3">
            <select
              value={category}
              disabled={!canEdit}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200"
            >
              <option value="vision">Founder Vision</option>
              <option value="constraint">Security / Budget Constraint</option>
              <option value="decision">Architecture Decision</option>
              <option value="skill">Team Skill Update</option>
              <option value="milestone">Completed Milestone</option>
            </select>
            <textarea
              rows={3}
              disabled={!canEdit}
              value={newMem}
              onChange={(e) => setNewMem(e.target.value)}
              placeholder={canEdit ? 'Write a decision or constraint to remember...' : 'Viewer role cannot write memory.'}
              className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-100 placeholder-slate-600 focus:border-indigo-500/50 focus:outline-none font-light disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={!canEdit || savingMem || !newMem.trim()}
              className="w-full py-2.5 rounded-full bg-emerald-500/85 hover:bg-emerald-500 text-white text-xs flex items-center justify-center gap-1.5 transition disabled:opacity-50"
            >
              {savingMem ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              Retain in Hindsight
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 bg-slate-900/50 border border-slate-800/80 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-editorial text-xl text-slate-100 flex items-center gap-2">
              <Database className="w-4 h-4 text-indigo-300" /> Memory Timeline ({memories.length})
            </h3>
          </div>
          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {memories.map((m) => (
              <div key={m.id} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-1.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-300 uppercase tracking-wider">
                    {m.category}
                  </span>
                  <span className="flex items-center gap-1 text-emerald-400/90">
                    <CheckCircle2 className="w-3 h-3" />
                    {m.synced_to_cloud ? 'Hindsight Cloud' : 'Local Cache'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-light leading-relaxed">{m.content}</p>
                <div className="text-[10px] text-slate-500">{m.created_by}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
