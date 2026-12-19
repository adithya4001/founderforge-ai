import React, { useState, useEffect } from 'react';
import { apiRequest } from './api/client';
import AuthScreen from './components/AuthScreen';
import Sidebar from './components/Sidebar';
import WorkspaceSetupModal from './components/WorkspaceSetupModal';
import HomeOverview from './components/HomeOverview';
import BuildMentorView from './components/BuildMentorView';
import SubAgentsStudio from './components/SubAgentsStudio';
import MemoryInspectorView from './components/MemoryInspectorView';
import IAMSettingsView from './components/IAMSettingsView';
import { Rocket } from 'lucide-react';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('ff_token') || '');
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('ff_user') || 'null'); } catch { return null; }
  });
  const [workspaces, setWorkspaces] = useState([]);
  const [activeWsId, setActiveWsId] = useState('');
  const [activeTab, setActiveTab] = useState('home');
  const [showNewWsModal, setShowNewWsModal] = useState(false);
  const [hindsightConnected, setHindsightConnected] = useState(false);

  const loadWorkspaces = async (preferWsId = null) => {
    try {
      const data = await apiRequest('/api/workspaces');
      const list = data.workspaces || [];
      setWorkspaces(list);
      if (preferWsId && list.some((w) => w.id === preferWsId)) {
        setActiveWsId(preferWsId);
      } else if (list.length > 0 && !list.some((w) => w.id === activeWsId)) {
        setActiveWsId(list[0].id);
      }
    } catch (err) {
      if (err.message.toLowerCase().includes('token')) {
        handleLogout();
      }
    }
  };

  useEffect(() => {
    apiRequest('/api/health')
      .then((h) => setHindsightConnected(Boolean(h.hindsight_cloud_connected)))
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (token) {
      loadWorkspaces();
    }
  }, [token]);

  const handleAuthSuccess = (newToken, newUser, preferWsId = null) => {
    localStorage.setItem('ff_token', newToken);
    localStorage.setItem('ff_user', JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
    setActiveTab('home');
    setTimeout(() => loadWorkspaces(preferWsId), 50);
  };

  const handleLogout = () => {
    localStorage.removeItem('ff_token');
    localStorage.removeItem('ff_user');
    setToken('');
    setUser(null);
    setWorkspaces([]);
    setActiveWsId('');
  };

  if (!token || !user) {
    return <AuthScreen onAuthSuccess={handleAuthSuccess} />;
  }

  const activeWorkspace = workspaces.find((w) => w.id === activeWsId) || null;

  return (
    <div className="flex h-screen bg-slate-950 text-slate-200 overflow-hidden">
      <Sidebar
        user={user}
        workspaces={workspaces}
        activeWorkspace={activeWorkspace}
        onSelectWorkspace={setActiveWsId}
        onOpenNewWorkspace={() => setShowNewWsModal(true)}
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onLogout={handleLogout}
        hindsightConnected={hindsightConnected}
      />

      <main className="flex-1 min-w-0 h-screen overflow-hidden bg-slate-950">
        {!activeWorkspace ? (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center space-y-5">
            <div className="p-4 rounded-3xl bg-indigo-500/10 border border-indigo-500/25 text-indigo-300">
              <Rocket className="w-7 h-7" />
            </div>
            <h2 className="font-editorial text-3xl text-slate-100">Create your first startup space</h2>
            <p className="text-xs text-slate-400 font-light max-w-sm leading-relaxed">
              Provision an isolated Hindsight Cloud memory bank for your startup, set your mission & vision, and invite your team.
            </p>
            <button
              onClick={() => setShowNewWsModal(true)}
              className="px-6 py-2.5 rounded-full bg-indigo-500/90 hover:bg-indigo-500 text-white text-xs transition"
            >
              + Create startup workspace
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'home' && <HomeOverview workspace={activeWorkspace} onNavigate={setActiveTab} />}
            {activeTab === 'mentor' && <BuildMentorView workspace={activeWorkspace} />}
            {activeTab === 'subagents' && <SubAgentsStudio workspace={activeWorkspace} />}
            {activeTab === 'memory' && <MemoryInspectorView workspace={activeWorkspace} />}
            {activeTab === 'iam' && (
              <IAMSettingsView workspace={activeWorkspace} onRefreshWorkspaces={() => loadWorkspaces(activeWorkspace.id)} />
            )}
          </>
        )}
      </main>

      {showNewWsModal && (
        <WorkspaceSetupModal
          onClose={() => setShowNewWsModal(false)}
          onCreated={(newWsId) => loadWorkspaces(newWsId)}
        />
      )}
    </div>
  );
}
