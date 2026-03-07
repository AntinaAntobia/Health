
import React, { useState, useEffect } from 'react';
import { AnalysisReport } from '../types';
import { api } from '../api';
import Markdown from 'react-markdown';

const AnalysisReports: React.FC = () => {
  const [reports, setReports] = useState<AnalysisReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<AnalysisReport | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  
  const [newReport, setNewReport] = useState({
    title: '',
    type: '慢病监控',
    summary: '',
    author: '长大山'
  });

  const fetchReports = () => {
    setLoading(true);
    api.getReports().then(data => {
      setReports(data);
      setLoading(false);
    });
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleCreateReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReport.title || !newReport.summary) return;
    
    try {
      await api.createReport(newReport);
      setIsCreating(false);
      setNewReport({ title: '', type: '慢病监控', summary: '', author: '长大山' });
      fetchReports();
    } catch (e) {
      alert("报告生成失败");
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto w-full space-y-12 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h2 className="text-4xl font-black dark:text-white tracking-tight">健康数据分析报告</h2>
          <p className="text-slate-500 mt-3 text-lg">基于 AI 引擎生成的城市居民健康画像与风险预测。</p>
        </div>
        <button 
          onClick={() => setIsCreating(true)}
          className="bg-primary hover:brightness-110 active:scale-95 transition-all text-white px-8 py-4 rounded-2xl font-black flex items-center gap-3 shadow-2xl shadow-primary/30"
        >
          <span className="material-symbols-outlined">auto_awesome</span>
          生成新报告
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {loading ? (
          <div className="col-span-full h-64 flex items-center justify-center">
             <div className="animate-spin size-10 border-4 border-primary/20 border-t-primary rounded-full"></div>
          </div>
        ) : reports.map(report => (
          <div key={report.id} className="bg-white dark:bg-[#1a212a] border border-slate-100 dark:border-slate-800 rounded-[32px] p-10 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-500 group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-8">
              <span className={`size-2.5 rounded-full flex ${report.status === 'COMPLETED' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></span>
            </div>
            
            <div className="mb-6">
              <span className="px-4 py-1.5 bg-primary/10 text-primary text-[11px] font-black uppercase tracking-widest rounded-full">
                {report.type}
              </span>
            </div>
            
            <h3 className="text-2xl font-black dark:text-white group-hover:text-primary transition-colors leading-tight">
              {report.title}
            </h3>
            
            <p className="text-slate-500 dark:text-slate-400 text-base mt-5 line-clamp-3 leading-relaxed">
              {report.summary}
            </p>
            
            <div className="mt-10 pt-8 border-t border-slate-50 dark:border-slate-800 flex justify-between items-center">
               <div className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.2em]">
                  {report.date} · {report.author}
               </div>
               <button 
                  onClick={() => setSelectedReport(report)}
                  className="text-primary hover:underline text-sm font-black flex items-center gap-1 group/btn"
                >
                  查看详情
                  <span className="material-symbols-outlined text-sm group-hover/btn:translate-x-1 transition-transform">arrow_forward</span>
               </button>
            </div>
          </div>
        ))}
      </div>

      {/* View Details Modal */}
      {selectedReport && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-[#1a212a] w-full max-w-3xl rounded-[40px] shadow-2xl animate-in zoom-in duration-300 relative">
            <button 
              onClick={() => setSelectedReport(null)}
              className="absolute top-6 right-6 p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
            >
              <span className="material-symbols-outlined text-2xl">close</span>
            </button>
            
            <div className="p-10 md:p-14 space-y-8">
              <div className="space-y-4">
                <span className="px-4 py-1.5 bg-primary/10 text-primary text-[11px] font-black uppercase tracking-widest rounded-full">
                  {selectedReport.type}
                </span>
                <h3 className="text-3xl md:text-4xl font-black dark:text-white leading-tight">
                  {selectedReport.title}
                </h3>
                <div className="flex items-center gap-4 text-sm text-slate-400 font-bold">
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-lg">calendar_today</span>
                    {selectedReport.date}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="material-symbols-outlined text-lg">person</span>
                    {selectedReport.author}
                  </div>
                </div>
              </div>

              <div className="p-8 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-100 dark:border-slate-800">
                <h4 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">报告摘要与详细分析</h4>
                <div className="markdown-body prose dark:prose-invert max-w-none text-slate-600 dark:text-slate-300 leading-loose">
                  <Markdown>{selectedReport.summary}</Markdown>
                </div>
              </div>

              <div className="flex justify-end pt-4">
                <button 
                  onClick={() => setSelectedReport(null)}
                  className="bg-primary text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-primary/20 hover:brightness-110 transition-all"
                >
                  确认阅毕
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create New Report Modal */}
      {isCreating && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1a212a] w-full max-w-2xl rounded-[40px] shadow-2xl animate-in fade-in zoom-in duration-300 overflow-hidden">
            <div className="p-8 md:p-10 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/30">
              <div className="flex items-center gap-4">
                <div className="size-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
                  <span className="material-symbols-outlined text-2xl">auto_awesome</span>
                </div>
                <h3 className="text-2xl font-black dark:text-white">生成 AI 健康分析报告</h3>
              </div>
              <button onClick={() => setIsCreating(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <form onSubmit={handleCreateReport} className="p-8 md:p-10 space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">报告标题 *</label>
                <input 
                  type="text" 
                  required
                  placeholder="请输入具有辨识度的报告标题" 
                  className="w-full h-14 px-6 rounded-2xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-primary/20 transition-all text-sm font-bold"
                  value={newReport.title}
                  onChange={e => setNewReport({...newReport, title: e.target.value})}
                />
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">分析类型</label>
                <select 
                  className="w-full h-14 px-6 rounded-2xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-primary/20 transition-all text-sm font-bold appearance-none"
                  value={newReport.type}
                  onChange={e => setNewReport({...newReport, type: e.target.value})}
                >
                  <option value="慢病监控">慢病监控</option>
                  <option value="流行病预防">流行病预防</option>
                  <option value="健康画像">居民健康画像</option>
                  <option value="系统效能">系统效能分析</option>
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-1">报告内容摘要 *</label>
                <textarea 
                  required
                  rows={6}
                  placeholder="描述报告的核心发现、统计结论与AI建议..." 
                  className="w-full p-6 rounded-2xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white focus:ring-2 focus:ring-primary/20 transition-all text-sm leading-relaxed font-medium"
                  value={newReport.summary}
                  onChange={e => setNewReport({...newReport, summary: e.target.value})}
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="flex-1 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl font-black text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all"
                >
                  取消
                </button>
                <button 
                  type="submit"
                  className="flex-2 bg-primary text-white px-12 py-4 rounded-2xl font-black shadow-xl shadow-primary/20 hover:brightness-110 transition-all flex items-center justify-center gap-2"
                >
                  <span className="material-symbols-outlined text-xl">auto_fix</span>
                  立即生成报告
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AnalysisReports;
