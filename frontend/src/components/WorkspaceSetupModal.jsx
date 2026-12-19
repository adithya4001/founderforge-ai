import React, { useState } from 'react';
import { X, Lock, Loader2, Rocket } from 'lucide-react';
import { apiRequest } from '../api/client';

export default function WorkspaceSetupModal({ onClose, onCreated }) {
  const [startupName, setStartupName] = useState('');
  const [tagline, setTagline] = useState('');
  const [companyType, setCompanyType] = useState('B2B SaaS');
  const [mission, setMission] = useState('');
  const [vision, setVision] = useState('');
  const [companyContext, setCompanyContext] = useState('');
  const [techStack, setTechStack] = useState('');
  const [teamSkills, setTeamSkills] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await apiRequest('/api/workspaces', {
        method: 'POST',
        body: {
          startup_name: startupName,
          tagline,
          company_type: companyType,
          mission,
          vision,
          company_context: companyContext,
          tech_stack: techStack,
          team_skills: teamSkills,
        },
      });
      onCreated(data.workspace_id);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4 max-h-[92vh] overflow-y-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Rocket className="w-5 h-5 text-indigo-400" />
            <h2 className="text-lg font-bold text-white">Create Isolated Startup Workspace</h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-3 rounded-lg bg-indigo-950/40 border border-indigo-500/30 text-xs text-indigo-200 flex items-center gap-2">
          <Lock className="w-4 h-4 shrink-0 text-indigo-400" />
          A dedicated Hindsight Cloud <code className="bg-slate-900 px-1 rounded">bank_id</code> will be provisioned. Your agent will adapt to your Company Type, Mission & Vision.
        </div>

        {error && <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Startup Name *</label>
              <input
                required
                value={startupName}
                onChange={(e) => setStartupName(e.target.value)}
                placeholder="e.g. MedSync AI"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Company Type / Industry *</label>
              <select
                value={companyType}
                onChange={(e) => setCompanyType(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:border-indigo-500 focus:outline-none"
              >
                <option>B2B SaaS</option>
                <option>FinTech</option>
                <option>HealthTech</option>
                <option>EdTech</option>
                <option>AgriTech / IoT</option>
                <option>D2C / E-Commerce</option>
                <option>AI / DeepTech</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">One-Line Tagline</label>
            <input
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g. Automated Clinic Triage & Billing"
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Company Mission *</label>
              <input
                required
                value={mission}
                onChange={(e) => setMission(e.target.value)}
                placeholder="What problem we solve daily..."
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Company Vision *</label>
              <input
                required
                value={vision}
                onChange={(e) => setVision(e.target.value)}
                placeholder="Where we aim to be in 5 years..."
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Project Requirements & Security Constraints *</label>
            <textarea
              required
              rows={3}
              value={companyContext}
              onChange={(e) => setCompanyContext(e.target.value)}
              placeholder="Describe what you are building, budget limits, compliance needs, and rules the AI must follow..."
              className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:border-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Target Tech Stack</label>
              <input
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                placeholder="React, FastAPI, PostgreSQL"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Team Skill Profile</label>
              <input
                value={teamSkills}
                onChange={(e) => setTeamSkills(e.target.value)}
                placeholder="Strong frontend, learning backend"
                className="w-full px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-sm text-white focus:border-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700">
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 disabled:opacity-50"
            >
              {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Provision Isolated Workspace
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
