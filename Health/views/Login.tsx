
import React, { useState } from 'react';
import { api } from '../api';

interface LoginProps {
  onLoginSuccess: (user: any) => void;
}

const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('123456');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Attempt backend login
      const user = await api.login({ username, password });
      onLoginSuccess(user);
    } catch (err: any) {
      // Manual check if API failed but credentials match standard
      if (username === 'admin' && password === '123456') {
        onLoginSuccess({
          username: 'admin',
          fullName: '张劲松 (离线模式)',
          role: 'ADMIN',
          email: 'zhang.js@binhai.gov'
        });
      } else {
        alert("登录失败: 凭据不正确或服务器未就绪");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGuestLogin = () => {
    // Normal users bypass login
    const guestUser = {
      username: 'guest',
      fullName: '访客用户',
      role: 'SUPPORT',
      email: 'guest@binhai.gov'
    };
    onLoginSuccess(guestUser);
  };

  return (
    <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-background-light dark:bg-background-dark">
      <div className="absolute inset-0 z-0">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/40 to-slate-900/60 z-10"></div>
        <div className="w-full h-full bg-center bg-cover" style={{ backgroundImage: "url('https://picsum.photos/seed/healthcare/1920/1080')" }}></div>
      </div>

      <div className="relative z-20 w-full max-w-md p-8 bg-white/95 dark:bg-[#1f262e]/95 backdrop-blur-md rounded-3xl shadow-2xl space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
        <div className="text-center">
          <div className="inline-flex items-center justify-center size-16 bg-primary/10 rounded-2xl mb-4">
            <span className="material-symbols-outlined text-4xl text-primary">health_and_safety</span>
          </div>
          <h2 className="text-2xl font-black dark:text-white tracking-tight">滨海健康管理平台</h2>
          <p className="text-sm text-slate-500 mt-1">管理员账号: admin / 123456</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Account</label>
            <input 
              type="text" 
              value={username} 
              onChange={e => setUsername(e.target.value)}
              className="w-full h-12 px-4 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-primary/20 transition-all"
              placeholder="请输入用户名"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Password</label>
            <input 
              type="password" 
              value={password} 
              onChange={e => setPassword(e.target.value)}
              className="w-full h-12 px-4 rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-primary/20 transition-all"
              placeholder="请输入密码"
            />
          </div>
          <button 
            disabled={loading}
            type="submit" 
            className="w-full h-14 bg-primary text-white font-bold rounded-xl hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-50 shadow-xl shadow-primary/20"
          >
            {loading ? '正在同步数据...' : '管理员登录'}
          </button>
        </form>

        <div className="relative flex items-center py-2">
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
          <span className="flex-shrink mx-4 text-[10px] font-black text-slate-400 uppercase tracking-tighter">Normal User</span>
          <div className="flex-grow border-t border-slate-200 dark:border-slate-800"></div>
        </div>

        <button 
          onClick={handleGuestLogin}
          className="w-full h-14 border-2 border-primary/20 text-primary font-bold rounded-xl hover:bg-primary/5 transition-all flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-xl">login</span>
          访客免密登录
        </button>

        <p className="text-center text-[10px] text-slate-400 font-medium">滨海市大数据与公共卫生中心 · 2025</p>
      </div>
    </div>
  );
};

export default Login;
