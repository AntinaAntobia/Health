
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ViewType, LogEntry } from './types';
import Sidebar from './components/Sidebar';
import Dashboard from './views/Dashboard';
import HealthRecords from './views/HealthRecords';
import SystemLogs from './views/SystemLogs';
import UserManagement from './views/UserManagement';
import AnalysisReports from './views/AnalysisReports';
import SecurityAudit from './views/SecurityAudit';
import Login from './views/Login';
import Settings from './views/Settings';
import { api } from './api';

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<ViewType>(ViewType.LOGIN);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isCompactMode, setIsCompactMode] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isOffline, setIsOffline] = useState(true);

  const userRef = useRef(user);
  useEffect(() => { userRef.current = user; }, [user]);

  const fetchLogs = useCallback(async () => {
    try {
      const data = await api.getLogs();
      setLogs(data);
      setIsOffline(api.isOffline);
    } catch (e) {}
  }, []);

  const addLog = useCallback(async (action: string, desc: string) => {
    const activeUser = userRef.current;
    const newLog: any = {
      timestamp: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-'),
      userId: activeUser?.fullName || activeUser?.username || 'system',
      initials: (activeUser?.fullName || activeUser?.username || 'S').charAt(0),
      actionType: action,
      description: desc,
      ipAddress: '127.0.0.1',
      status: '成功'
    };
    try {
      await api.addLog(newLog);
      await fetchLogs(); 
    } catch (e) {
      setLogs(prev => [newLog, ...prev]);
    }
  }, [fetchLogs]);

  useEffect(() => {
    if (currentView !== ViewType.LOGIN) {
      fetchLogs();
      const interval = setInterval(fetchLogs, 5000);
      return () => clearInterval(interval);
    }
  }, [currentView, fetchLogs]);

  const toggleDarkMode = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleLogin = (userData: any) => {
    setUser(userData);
    setCurrentView(ViewType.DASHBOARD);
  };

  const renderContent = () => {
    const userRole = user?.role === 'ADMIN' ? 'ADMIN' : (user?.role === 'SUPPORT' ? 'SUPPORT' : 'USER');
    const isAdmin = userRole === 'ADMIN';
    
    switch (currentView) {
      case ViewType.DASHBOARD: return <Dashboard logs={logs} userRole={userRole} />;
      case ViewType.HEALTH_RECORDS: return <HealthRecords isAdmin={isAdmin} onLog={addLog} compactMode={isCompactMode} />;
      case ViewType.ANALYSIS_REPORTS: return <AnalysisReports />;
      case ViewType.SECURITY_AUDIT: return <SecurityAudit />;
      case ViewType.SYSTEM_LOGS: return <SystemLogs logs={logs} onLog={addLog} isAdmin={isAdmin} onRefresh={fetchLogs} compactMode={isCompactMode} />;
      case ViewType.USER_MANAGEMENT: return <UserManagement isAdmin={isAdmin} onLog={addLog} currentUser={user} onUserUpdate={setUser} />;
      case ViewType.SETTINGS: return (
        <Settings 
          user={user} 
          isDarkMode={isDarkMode} 
          toggleDarkMode={toggleDarkMode} 
          isOffline={isOffline} 
          isCompactMode={isCompactMode}
          setIsCompactMode={setIsCompactMode}
          onUserUpdate={setUser}
          onLog={addLog}
        />
      );
      default: return <Dashboard logs={logs} userRole={userRole} />;
    }
  };

  if (currentView === ViewType.LOGIN) return <Login onLoginSuccess={handleLogin} />;

  return (
    <div className="flex h-screen overflow-hidden bg-background-light dark:bg-background-dark font-display">
      <Sidebar 
        currentView={currentView} 
        setView={setCurrentView} 
        userRole={user?.role === 'ADMIN' ? 'ADMIN' : (user?.role === 'SUPPORT' ? 'SUPPORT' : 'USER')}
        userFullName={user?.fullName}
        avatarSrc={user?.avatarData || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.fullName || 'user'}`}
        onLogout={() => setCurrentView(ViewType.LOGIN)}
      />
      <main className="flex-1 flex flex-col overflow-y-auto relative">
        <header className="sticky top-0 z-30 flex items-center justify-between bg-white/80 dark:bg-[#151a21]/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-8 py-4">
          <div className="flex items-center gap-4">
            <h2 className="text-slate-900 dark:text-white text-xl font-bold tracking-tight">滨海健康管理系统</h2>
            <div className="flex gap-2">
              <span className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase ${isOffline ? 'bg-amber-100 text-amber-700' : 'bg-green-100 text-green-700'}`}>
                {isOffline ? '离线/Mock' : '在线/已连接'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <button onClick={toggleDarkMode} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-lg"><span className="material-symbols-outlined">{isDarkMode ? 'light_mode' : 'dark_mode'}</span></button>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-black dark:text-white leading-none">{user?.fullName}</p>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">{user?.role === 'ADMIN' ? '超级管理员' : '系统支持'}</p>
              </div>
              <img src={user?.avatarData || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.fullName || 'user'}`} className="size-10 rounded-xl object-cover" />
            </div>
          </div>
        </header>
        {renderContent()}
      </main>
    </div>
  );
};

export default App;
