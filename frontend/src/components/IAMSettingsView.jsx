import React, { useState, useEffect } from 'react';
import { UserPlus, Trash2, Lock, CheckCircle2, Loader2 } from 'lucide-react';
import { apiRequest } from '../api/client';

const FEATURE_PERMISSIONS = [
  { id: 'mentor', label: 'Build Mentor' },
  { id: 'doubt', label: 'Doubt Coach' },
  { id: 'subagents', label: 'Sub-Agents' },
  { id: 'memory', label: 'Memory Lab' },
  { id: 'iam', label: 'IAM Admin' },
];

export default function IAMSettingsView({ workspace, onRefreshWorkspaces }) {
  const [memberName, setMemberName] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [designation, setDesignation] = useState('');
  const [memberRole, setMemberRole] = useState('editor');
  const [permissions, setPermissions] = useState(['mentor', 'doubt', 'subagents', 'memory']);

  const [companyType, setCompanyType] = useState(workspace.company_type || 'B2B SaaS');
  const [mission, setMission] = useState(workspace.mission || '');
  const [vision, setVision] = useState(workspace.vision || '');
  const [contextText, setContextText] = useState(workspace.company_context || '');
  const [techStack, setTechStack] = useState(workspace.tech_stack || '');
  const [teamSkills, setTeamSkills] = useState(workspace.team_skills || '');

  const [statusMsg, setStatusMsg] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setCompanyType(workspace.company_type || 'B2B SaaS');
    setMission(workspace.mission || '');
    setVision(workspace.vision || '');
    setContextText(workspace.company_context || '');
    setTechStack(workspace.tech_stack || '');
    setTeamSkills(workspace.team_skills || '');
  }, [workspace?.id]);

  const isAdmin = workspace.role === 'admin';

  const togglePermission = (permId) => {
    setPermissions((prev) =>
      prev.includes(permId) ? prev.filter((p) => p !== permId) : [...prev, permId]
    );
  };

  const handleAddMember = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setLoading(true);
    try {
      const res = await apiRequest(`/api/workspaces/${workspace.id}/members`, {
        method: 'POST',
        body: {
          member_email: memberEmail,
          member_name: memberName,
          designation,
          role: memberRole,
          permissions,
        },
      });
      setMemberName('');
      setMemberEmail('');
      setDesignation('');
      setStatusMsg(res.message);
      onRefreshWorkspaces();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (email, newRole) => {
    setError('');
    try {
      const res = await apiRequest(`/api/workspaces/${workspace.id}/members/${encodeURIComponent(email)}`, {
        method: 'PATCH',
        body: { role: newRole },
      });
      setStatusMsg(res.message);
      onRefreshWorkspaces();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleRemove = async (email) => {
    setError('');
    try {
      const res = await apiRequest(`/api/workspaces/${workspace.id}/members/${encodeURIComponent(email)}`, {
        method: 'DELETE',
      });
      setStatusMsg(res.message);
      onRefreshWorkspaces();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSaveContext = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    setLoading(true);
    try {
      const res = await apiRequest(`/api/workspaces/${workspace.id}/context`, {
        method: 'PUT',
        body: {
          company_type: companyType,
          mission,
          vision,
          company_context: contextText,
          tech_stack: techStack,
          team_skills: teamSkills,
        },
      });
      setStatusMsg(res.message);
      onRefreshWorkspaces();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto px-6 md:px-10 py-8 max-w-6xl mx-auto space-y-7">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div className="space-y-1">
          <div className="text-[10px] uppercase tracking-[0.18em] text-indigo-300/80">Governance & Environment</div>
          <h1 className="font-editorial text-4xl text-slate-100 font-normal">Team & workspace vault.</h1>
        </div>
        <div className="px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-mono flex items-center gap-1.5">
          <Lock className="w-3 h-3" /> {workspace.bank_id}
        </div>
      </div>

      {statusMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" /> {statusMsg}
        </div>
      )}
      {error && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs">{error}</div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Team Directory & Permissions */}
        <div className="bg-slate-900/50 border border-slate-800/80 rounded-3xl p-6 space-y-5">
          <h2 className="font-editorial text-2xl text-slate-100">Team directory</h2>

          {isAdmin ? (
            <form onSubmit={handleAddMember} className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-3">
              <div className="text-[11px] text-indigo-300/90">Invite team member</div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  required
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="Full name"
                  className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500/50 focus:outline-none font-light"
                />
                <input
                  required
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  placeholder="Designation"
                  className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500/50 focus:outline-none font-light"
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="email"
                  required
                  value={memberEmail}
                  onChange={(e) => setMemberEmail(e.target.value)}
                  placeholder="teammate@startup.com"
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 focus:border-indigo-500/50 focus:outline-none font-light"
                />
                <select
                  value={memberRole}
                  onChange={(e) => setMemberRole(e.target.value)}
                  className="px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-200"
                >
                  <option value="editor">Editor</option>
                  <option value="viewer">Viewer</option>
                  <option value="admin">Admin</option>
                </select>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="text-[10px] uppercase tracking-[0.14em] text-slate-500">Feature access</div>
                <div className="flex flex-wrap gap-1.5">
                  {FEATURE_PERMISSIONS.map((fp) => {
                    const checked = permissions.includes(fp.id);
                    return (
                      <label
                        key={fp.id}
                        className={`px-3 py-1 rounded-full border text-[11px] cursor-pointer flex items-center gap-1.5 transition ${
                          checked
                            ? 'bg-indigo-500/15 border-indigo-500/40 text-indigo-200'
                            : 'bg-slate-900 border-slate-800 text-slate-500'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => togglePermission(fp.id)}
                          className="accent-indigo-500"
                        />
                        {fp.label}
                      </label>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-full bg-indigo-500/90 hover:bg-indigo-500 text-white text-xs flex items-center justify-center gap-1.5 transition"
              >
                <UserPlus className="w-3.5 h-3.5" /> Assign role & add member
              </button>
            </form>
          ) : (
            <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-200/90 text-xs font-light">
              Only workspace Admins can invite members or change roles.
            </div>
          )}

          <div className="divide-y divide-slate-800/70 border border-slate-800/80 rounded-2xl overflow-hidden">
            {(workspace.members || []).map((m) => (
              <div key={m.user_email} className="p-4 bg-slate-950/60 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-xs text-indigo-200 shrink-0">
                    {(m.member_name || m.user_email || '?')[0].toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs text-slate-100 truncate">
                      {m.member_name || m.user_email.split('@')[0]}{' '}
                      <span className="text-indigo-300/80 font-light">· {m.designation || 'Member'}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 truncate font-light">{m.user_email}</div>
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {(m.permissions || []).map((p) => (
                        <span
                          key={p}
                          className="text-[9px] px-2 py-0.5 rounded-full bg-slate-900 text-emerald-300/90 uppercase tracking-wider border border-slate-800"
                        >
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    disabled={!isAdmin}
                    value={m.role}
                    onChange={(e) => handleRoleChange(m.user_email, e.target.value)}
                    className="px-2.5 py-1 rounded-full bg-slate-900 border border-slate-800 text-[11px] text-indigo-300 disabled:opacity-50"
                  >
                    <option value="admin">Admin</option>
                    <option value="editor">Editor</option>
                    <option value="viewer">Viewer</option>
                  </select>
                  {isAdmin && (
                    <button
                      onClick={() => handleRemove(m.user_email)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 transition"
                      title="Revoke access"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Company Mission, Vision & Profile */}
        <div className="bg-slate-900/50 border border-slate-800/80 rounded-3xl p-6 space-y-5">
          <div>
            <h2 className="font-editorial text-2xl text-slate-100">Company profile</h2>
            <p className="text-xs text-slate-400 font-light mt-1">
              Synced directly to Hindsight Cloud so every agent speaks your domain language.
            </p>
          </div>
          <form onSubmit={handleSaveContext} className="space-y-3.5">
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Company type</label>
              <select
                disabled={!isAdmin}
                value={companyType}
                onChange={(e) => setCompanyType(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 disabled:opacity-50"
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
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Mission</label>
              <input
                disabled={!isAdmin}
                value={mission}
                onChange={(e) => setMission(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:border-indigo-500/50 focus:outline-none font-light disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Vision</label>
              <input
                disabled={!isAdmin}
                value={vision}
                onChange={(e) => setVision(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:border-indigo-500/50 focus:outline-none font-light disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Requirements & constraints</label>
              <textarea
                rows={3}
                disabled={!isAdmin}
                value={contextText}
                onChange={(e) => setContextText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:border-indigo-500/50 focus:outline-none font-light disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Tech stack</label>
              <input
                disabled={!isAdmin}
                value={techStack}
                onChange={(e) => setTechStack(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:border-indigo-500/50 focus:outline-none font-light disabled:opacity-50"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Team skills</label>
              <textarea
                rows={2}
                disabled={!isAdmin}
                value={teamSkills}
                onChange={(e) => setTeamSkills(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-slate-100 focus:border-indigo-500/50 focus:outline-none font-light disabled:opacity-50"
              />
            </div>
            {isAdmin && (
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 rounded-full bg-indigo-500/90 hover:bg-indigo-500 text-white text-xs flex items-center justify-center gap-2 transition disabled:opacity-50"
              >
                {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Save & sync to Hindsight
              </button>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
