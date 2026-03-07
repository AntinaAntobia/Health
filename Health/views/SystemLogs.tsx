
import React from 'react';
import { LogEntry } from '../types';
import { api } from '../api';

interface SystemLogsProps {
  logs: LogEntry[];
  onLog: (action: string, desc: string) => void;
  isAdmin: boolean;
  onRefresh: () => void;
  compactMode?: boolean;
}

const SystemLogs: React.FC<SystemLogsProps> = ({ logs, onLog, isAdmin, onRefresh, compactMode }) => {
  const generateReport = () => {
    onLog('导出审计', `用户导出了包含 ${logs.length} 条记录的审计摘要`);
    const reportData = logs.map(l => `[${l.timestamp}] ${l.userId} | ${l.actionType}: ${l.description} (${l.status})`).join("\n");
    const header = "滨海市健康管理系统 - 审计日志摘要\n-------------------------------------------\n";
    
    const blob = new Blob([header + reportData], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Audit_Log_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleClearLogs = async () => {
    if (!isAdmin) return;
    if (window.confirm('确定要清空所有系统日志吗？此操作不可撤销。')) {
      try {
        await api.clearLogs();
        onLog('清空日志', '管理员执行了全局日志清理操作');
        onRefresh();
      } catch (e) {
        alert("清理失败");
      }
    }
  };

  const handleDeleteLog = async (timestamp: string) => {
    if (!isAdmin) return;
    try {
      await api.deleteLog(timestamp);
      onRefresh();
    } catch (e) {
      alert("删除日志失败");
    }
  };

  const tablePadding = compactMode ? 'px-4 py-2' : 'px-6 py-4';

  return (
    <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
      <div className="px-8 pt-8 pb-4">
        <div className="flex flex-wrap justify-between items-end gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-3xl font-black tracking-tight text-[#0e1b1a] dark:text-white">系统日志</h2>
            <p className="text-[#4f9690] text-sm font-medium">监控并审计平台内所有的管理操作行为。</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={generateReport}
              className="flex items-center justify-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm font-bold shadow-sm hover:bg-gray-50 transition-all dark:text-white"
            >
              <span className="material-symbols-outlined text-lg text-primary">download</span>
              导出审计摘要
            </button>
            {isAdmin && (
              <button 
                onClick={handleClearLogs}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-600 border border-red-100 rounded-lg text-sm font-bold shadow-sm hover:bg-red-100 transition-all"
              >
                <span className="material-symbols-outlined text-lg">delete_sweep</span>
                清空日志
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto px-8 pb-8 mt-4">
        <div className="bg-white dark:bg-[#151b23] border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-50 dark:bg-gray-800/50 border-b border-gray-200 dark:border-gray-800">
              <tr>
                <th className={`${tablePadding} text-[11px] font-bold text-gray-500 uppercase tracking-wider`}>时间戳</th>
                <th className={`${tablePadding} text-[11px] font-bold text-gray-500 uppercase tracking-wider`}>用户</th>
                <th className={`${tablePadding} text-[11px] font-bold text-gray-500 uppercase tracking-wider`}>类型</th>
                <th className={`${tablePadding} text-[11px] font-bold text-gray-500 uppercase tracking-wider`}>描述</th>
                <th className={`${tablePadding} text-[11px] font-bold text-gray-500 uppercase tracking-wider`}>状态</th>
                {isAdmin && <th className={`${tablePadding} text-[11px] font-bold text-gray-500 uppercase tracking-wider text-right`}>管理</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
              {logs.map((log, idx) => (
                <tr key={idx} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors">
                  <td className={`${tablePadding} whitespace-nowrap text-sm text-gray-500 dark:text-gray-400 font-mono text-[12px]`}>{log.timestamp}</td>
                  <td className={`${tablePadding} whitespace-nowrap`}>
                    <div className="flex items-center gap-2">
                      <div className="size-6 rounded bg-primary/10 text-primary flex items-center justify-center text-[10px] font-bold">{log.initials}</div>
                      <span className="text-sm font-semibold text-gray-900 dark:text-gray-100">{log.userId}</span>
                    </div>
                  </td>
                  <td className={`${tablePadding} whitespace-nowrap`}>
                    <span className="px-2 py-1 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400">{log.actionType}</span>
                  </td>
                  <td className={`${tablePadding} text-sm text-gray-600 dark:text-gray-300`}>{log.description}</td>
                  <td className={`${tablePadding} whitespace-nowrap`}>
                    <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400">
                      <span className="size-1.5 rounded-full bg-green-500"></span>
                      <span className="text-[10px] font-bold uppercase">{log.status}</span>
                    </div>
                  </td>
                  {isAdmin && (
                    <td className={`${tablePadding} text-right`}>
                      <button 
                        onClick={() => handleDeleteLog(log.timestamp)}
                        className="text-gray-400 hover:text-red-500 transition-colors"
                      >
                        <span className="material-symbols-outlined text-lg">delete</span>
                      </button>
                    </td>
                  )}
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-20 text-center text-slate-400 text-sm italic">无日志数据记录</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default SystemLogs;
