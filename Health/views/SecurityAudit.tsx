
import React, { useState, useEffect } from 'react';
import { SecurityAudit } from '../types';
import { api } from '../api';

const SecurityAuditView: React.FC = () => {
  const [audits, setAudits] = useState<SecurityAudit[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAudits().then(data => {
      setAudits(data);
      setLoading(false);
    });
  }, []);

  const getSeverityStyle = (s: string) => {
    switch(s) {
      case 'CRITICAL': return 'bg-red-500 text-white shadow-lg shadow-red-500/30';
      case 'HIGH': return 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400';
      case 'MEDIUM': return 'bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400';
      default: return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400';
    }
  }

  return (
    <div className="p-8 max-w-7xl mx-auto w-full space-y-12 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black dark:text-white tracking-tight">系统活跃安全审计</h2>
          <p className="text-slate-500 mt-3 text-lg">实时监控系统完整性与潜在漏洞防护，保障档案数据安全。</p>
        </div>
        <div className="flex gap-4">
          <div className="px-6 py-3 bg-emerald-100 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-400 rounded-2xl text-xs font-black flex items-center gap-2 border border-emerald-200/50 dark:border-emerald-800/50">
            <span className="material-symbols-outlined text-lg">verified_user</span>
            SSL 加密活跃
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-[#1a212a] border border-slate-200 dark:border-slate-800 rounded-[32px] overflow-hidden shadow-2xl shadow-slate-200/50 dark:shadow-none">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50/50 dark:bg-slate-800/50 border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">检查点 / 目标系统</th>
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">严重程度</th>
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em]">上次检查</th>
                <th className="px-10 py-6 text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] text-right">当前状态</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
              {loading ? (
                <tr>
                  <td colSpan={4} className="py-20 text-center">
                    <div className="animate-spin size-8 border-4 border-primary/20 border-t-primary rounded-full mx-auto"></div>
                  </td>
                </tr>
              ) : audits.map(audit => (
                <tr key={audit.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all duration-300">
                  <td className="px-10 py-8">
                     <p className="text-lg font-black dark:text-white">{audit.checkPoint}</p>
                     <p className="text-sm text-slate-400 mt-2 font-medium">{audit.targetSystem}</p>
                  </td>
                  <td className="px-10 py-8">
                     <span className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider ${getSeverityStyle(audit.severity)}`}>
                       {audit.severity}
                     </span>
                  </td>
                  <td className="px-10 py-8 text-sm text-slate-500 dark:text-slate-400 font-mono font-bold">
                    {audit.lastChecked}
                  </td>
                  <td className="px-10 py-8 text-right">
                    <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-2xl text-[11px] font-black uppercase tracking-widest ${audit.status === 'RESOLVED' ? 'bg-emerald-50 dark:bg-emerald-900/10 text-emerald-600' : 'bg-red-50 dark:bg-red-900/10 text-red-600 animate-pulse'}`}>
                      <span className={`size-2 rounded-full ${audit.status === 'RESOLVED' ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]' : 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)]'}`}></span>
                      {audit.status === 'RESOLVED' ? '已修复' : '存在风险'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SecurityAuditView;
