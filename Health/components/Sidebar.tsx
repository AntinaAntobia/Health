
import React from 'react';
import { ViewType } from '../types';

interface SidebarProps {
  currentView: ViewType;
  setView: (view: ViewType) => void;
  userRole: 'ADMIN' | 'USER' | 'SUPPORT';
  userFullName?: string;
  avatarSrc?: string;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, setView, userRole, userFullName, avatarSrc, onLogout }) => {
  const menuItems = [
    { id: ViewType.DASHBOARD, label: '控制台', icon: 'dashboard', roles: ['ADMIN', 'USER', 'SUPPORT'] },
    { id: ViewType.HEALTH_RECORDS, label: '健康档案', icon: 'clinical_notes', roles: ['ADMIN', 'USER', 'SUPPORT'] },
    { id: ViewType.ANALYSIS_REPORTS, label: '分析报告', icon: 'analytics', roles: ['ADMIN'] },
    { id: ViewType.SECURITY_AUDIT, label: '安全审计', icon: 'security', roles: ['ADMIN'] },
    { id: ViewType.SYSTEM_LOGS, label: '系统日志', icon: 'receipt_long', roles: ['ADMIN'] },
    { id: ViewType.USER_MANAGEMENT, label: '用户管理', icon: 'group', roles: ['ADMIN'] },
    { id: ViewType.SETTINGS, label: '设置', icon: 'settings', roles: ['ADMIN', 'USER', 'SUPPORT'] },
  ].filter(item => item.roles.includes(userRole));

  return (
    <aside className="w-72 bg-white dark:bg-[#151a21] border-r border-slate-200 dark:border-slate-800 flex flex-col shrink-0">
      <div className="p-6 flex items-center gap-3">
        <div className="bg-primary size-10 rounded-xl flex items-center justify-center text-white">
          <span className="material-symbols-outlined text-2xl">health_and_safety</span>
        </div>
        <div className="flex flex-col">
          <h1 className="text-primary text-lg font-bold leading-tight">滨海健康</h1>
          <p className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">城市管理系统</p>
        </div>
      </div>
      
      <nav className="flex-1 px-4 py-4 flex flex-col gap-2 overflow-y-auto custom-scrollbar">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setView(item.id)}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
              currentView === item.id
                ? 'bg-primary text-white shadow-lg shadow-primary/20'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <span className="material-symbols-outlined">{item.icon}</span>
            <p className="text-sm font-semibold">{item.label}</p>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-slate-100 dark:border-slate-800 mt-auto">
        <div className="flex items-center gap-3 p-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl">
          <img 
            src={avatarSrc}
            className="size-8 rounded-full border border-primary/20 object-cover"
            alt="User"
          />
          <div className="flex-1 min-w-0">
            <p className="text-xs font-bold truncate dark:text-white">{userFullName || '系统管理员'}</p>
            <p className="text-[10px] text-slate-500 truncate">{userRole === 'ADMIN' ? '超级管理员' : '系统支持'}</p>
          </div>
          <button 
            onClick={onLogout}
            className="material-symbols-outlined text-slate-400 hover:text-red-500 cursor-pointer text-lg"
            title="退出登录"
          >
            logout
          </button>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
