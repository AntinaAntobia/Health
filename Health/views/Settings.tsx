
import React, { useState, useRef } from 'react';
import { api } from '../api';

interface SettingsProps {
  user: any;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  isOffline: boolean;
  isCompactMode: boolean;
  setIsCompactMode: (val: boolean) => void;
  onUserUpdate: (user: any) => void;
  onLog: (action: string, desc: string) => void;
}

const Settings: React.FC<SettingsProps> = ({ 
  user, 
  isDarkMode, 
  toggleDarkMode, 
  isOffline, 
  isCompactMode, 
  setIsCompactMode,
  onUserUpdate,
  onLog
}) => {
  const [notifications, setNotifications] = useState({
    healthAlerts: true,
    systemReports: false,
    securityLogs: true
  });

  const [avatarPreview, setAvatarPreview] = useState<string | null>(user?.avatarData || null);
  const [isUpdating, setIsUpdating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleClearCache = () => {
    if (window.confirm('警告：此操作将清空所有本地存储的模拟数据（居民档案、日志等），并重置系统。确定继续吗？')) {
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('binhai_')) {
          localStorage.removeItem(key);
        }
      });
      window.location.reload();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert("图片大小不能超过 2MB");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setAvatarPreview(base64String);
        updateUserAvatar(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  const updateUserAvatar = async (base64Data: string) => {
    setIsUpdating(true);
    try {
      const updatedUser = { ...user, avatarData: base64Data };
      await api.updateResident(user.id || 1, updatedUser); 
      onUserUpdate(updatedUser);
      onLog('头像更新', '用户上传并更改了系统头像');
    } catch (e) {
      alert("头像保存失败");
    } finally {
      setIsUpdating(false);
    }
  };

  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleOpenKeySelector = async () => {
    if (window.aistudio) {
      await window.aistudio.openSelectKey();
      onLog('API 授权变更', '用户手动触发了 API 密钥更换流程');
    }
  };

  const currentAvatarSrc = avatarPreview || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.avatarSeed || user?.fullName || 'user'}`;

  return (
    <div className="p-8 max-w-5xl mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="mb-8">
        <h2 className="text-3xl font-black tracking-tight dark:text-white">系统设置</h2>
        <p className="text-slate-500 text-sm mt-1">管理您的个人偏好与系统运行参数。</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 text-center shadow-sm">
            <div className="relative inline-block group cursor-pointer" onClick={handleTriggerUpload}>
              <img 
                src={currentAvatarSrc}
                className="size-24 rounded-3xl mx-auto bg-slate-100 dark:bg-slate-800 border-4 border-white dark:border-slate-800 shadow-xl transition-all duration-300 group-hover:brightness-75 object-cover"
                alt="Avatar"
              />
              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                <span className="material-symbols-outlined text-white text-3xl">photo_camera</span>
              </div>
              <div className="absolute -bottom-2 -right-2 size-8 bg-emerald-500 rounded-xl border-4 border-white dark:border-slate-900 flex items-center justify-center">
                <span className="material-symbols-outlined text-white text-xs">verified</span>
              </div>
            </div>
            
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange} 
            />

            <div className="mt-6">
              <button 
                onClick={handleTriggerUpload}
                disabled={isUpdating}
                className="text-[10px] font-black text-primary uppercase tracking-widest hover:underline disabled:opacity-50"
              >
                {isUpdating ? '正在同步...' : '点击上传新头像'}
              </button>
            </div>

            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800">
              <h3 className="text-xl font-black dark:text-white">{user?.fullName}</h3>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">{user?.role === 'ADMIN' ? '超级管理员' : '系统支持'}</p>
            </div>
          </div>

          <div className="bg-primary/5 rounded-3xl p-6 border border-primary/10">
            <div className="flex items-center gap-3 text-primary mb-3">
              <span className="material-symbols-outlined">info</span>
              <span className="font-black text-sm uppercase">版本信息</span>
            </div>
            <p className="text-[10px] text-primary/60 font-bold leading-relaxed">
              滨海健康管理系统 v2.5.0-PRO<br/>
              内核版本: Gemini-Live-Enabled<br/>
              状态: {isOffline ? '离线边缘计算模式' : '云端同步模式'}
            </p>
          </div>
        </div>

        <div className="md:col-span-2 space-y-6">
          <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="px-8 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <span className="material-symbols-outlined text-primary">vpn_key</span>
              <h4 className="font-black dark:text-white">API 授权管理</h4>
            </div>
            <div className="p-8">
              <div className="flex items-center justify-between p-5 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                <div className="max-w-[70%]">
                  <p className="font-bold dark:text-white">当前 API 密钥授权</p>
                  <p className="text-xs text-slate-500 mt-1">
                    系统目前使用 Google Gemini AI 引擎进行数据分析。如果 AI 无法正常工作，请重新选择具有计费权限的 API 项目密钥。
                  </p>
                </div>
                <button 
                  onClick={handleOpenKeySelector}
                  className="px-5 py-2.5 bg-primary text-white rounded-xl text-xs font-black hover:brightness-110 transition-all shadow-lg shadow-primary/20 flex items-center gap-2"
                >
                  <span className="material-symbols-outlined text-sm">sync</span>
                  切换密钥
                </button>
              </div>
              <p className="mt-4 text-[10px] text-slate-400 font-medium italic">
                注意：所选密钥项目必须在 Google AI Studio 中配置了有效的结算信息。更多信息请访问 <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-primary hover:underline">结算文档</a>。
              </p>
            </div>
          </section>

          <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="px-8 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <span className="material-symbols-outlined text-primary">palette</span>
              <h4 className="font-black dark:text-white">界面外观</h4>
            </div>
            <div className="p-8 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-bold dark:text-white">深色模式</p>
                  <p className="text-xs text-slate-500 mt-1">减少屏幕光亮对视觉的疲劳。</p>
                </div>
                <button 
                  onClick={toggleDarkMode}
                  className={`relative w-14 h-7 rounded-full transition-all duration-300 ${isDarkMode ? 'bg-primary' : 'bg-slate-200'}`}
                >
                  <div className={`absolute top-1 size-5 rounded-full bg-white shadow-md transition-all duration-300 ${isDarkMode ? 'left-8' : 'left-1'}`}></div>
                </button>
              </div>
            </div>
          </section>

          <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="px-8 py-5 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <span className="material-symbols-outlined text-red-500">dangerous</span>
              <h4 className="font-black dark:text-white">系统维护与危险区</h4>
            </div>
            <div className="p-8">
              <div className="flex items-center justify-between p-4 bg-red-50 dark:bg-red-900/10 rounded-2xl border border-red-100 dark:border-red-900/30">
                <div className="max-w-[70%]">
                  <p className="font-bold text-red-700 dark:text-red-400">重置本地数据库</p>
                  <p className="text-xs text-red-600/70 dark:text-red-400/60 mt-1">此操作将清空所有离线缓存的数据，操作不可撤销。</p>
                </div>
                <button 
                  onClick={handleClearCache}
                  className="px-5 py-2.5 bg-red-600 text-white rounded-xl text-xs font-black hover:bg-red-700 transition-all shadow-lg shadow-red-500/20"
                >
                  立即重置
                </button>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Settings;
