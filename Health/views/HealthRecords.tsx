
import React, { useState, useEffect, useCallback } from 'react';
import { Resident } from '../types';
import { api } from '../api';
import { geminiService } from '../services/geminiService';
import Markdown from 'react-markdown';

interface HealthRecordsProps {
  isAdmin: boolean;
  onLog: (action: string, desc: string) => void;
  compactMode?: boolean;
}

interface ValidationErrors {
  name?: string;
  age?: string;
  phone?: string;
  bloodPressure?: string;
  bloodSugar?: string;
}

const HealthRecords: React.FC<HealthRecordsProps> = ({ isAdmin, onLog, compactMode }) => {
  const [residents, setResidents] = useState<Resident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedResident, setSelectedResident] = useState<Resident | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [aiReport, setAiReport] = useState<{ content: string; residentName: string } | null>(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  
  const [filters, setFilters] = useState({ 
    name: '', 
    gender: '', 
    status: '', 
    minAge: '', 
    maxAge: '' 
  });

  const [newResident, setNewResident] = useState<Partial<Resident>>({
    name: '', age: 0, gender: '男', phone: '', bloodPressure: '120/80', bloodSugar: 5.0, status: '健康', medicalNotes: ''
  });

  const fetchResidents = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filters.name) params.name = filters.name;
      if (filters.gender) params.gender = filters.gender;
      if (filters.minAge) params.minAge = filters.minAge;
      if (filters.maxAge) params.maxAge = filters.maxAge;
      if (filters.status) {
        const statusMap: any = { '健康': 'HEALTHY', '预警': 'WARNING', '危险': 'DANGER' };
        params.status = statusMap[filters.status] || filters.status;
      }

      const data = await api.getResidents(params);
      setResidents(data.map((r: any) => ({
        ...r,
        id: r.residentId,
        initials: r.name.charAt(0).toUpperCase(),
        status: r.status === 'HEALTHY' ? '健康' : r.status === 'WARNING' ? '预警' : r.status === 'DANGER' ? '危险' : r.status
      })));
    } catch (e) {
      console.error("加载健康档案失败", e);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchResidents();
  }, [fetchResidents]);

  const validateForm = (): boolean => {
    const newErrors: ValidationErrors = {};
    const nameRegex = /^[\u4e00-\u9fa5·]{2,20}$/;
    if (!newResident.name?.trim()) {
      newErrors.name = '姓名不能为空';
    } else if (!nameRegex.test(newResident.name)) {
      newErrors.name = '姓名格式不正确（需2-20位中文）';
    }

    if (newResident.age === undefined || isNaN(newResident.age)) {
      newErrors.age = '年龄不能为空';
    } else if (newResident.age < 0 || newResident.age > 150) {
      newErrors.age = '年龄需在 0-150 岁之间';
    }

    const phoneRegex = /^1[3-9]\d{9}$/;
    if (!newResident.phone?.trim()) {
      newErrors.phone = '联系电话不能为空';
    } else if (!phoneRegex.test(newResident.phone)) {
      newErrors.phone = '请输入有效的11位中国大陆手机号';
    }

    const bpRegex = /^(\d{2,3})\/(\d{2,3})$/;
    if (!newResident.bloodPressure?.trim()) {
      newErrors.bloodPressure = '血压数据不能为空';
    } else {
      const match = newResident.bloodPressure.match(bpRegex);
      if (!match) {
        newErrors.bloodPressure = '格式错误，需为 收缩压/舒张压 (例: 120/80)';
      } else {
        const sys = parseInt(match[1]);
        const dia = parseInt(match[2]);
        if (sys < 70 || sys > 250 || dia < 40 || dia > 150) {
          newErrors.bloodPressure = '血压数值超出人类生理极限范围';
        }
      }
    }

    if (newResident.bloodSugar === undefined || isNaN(newResident.bloodSugar)) {
      newErrors.bloodSugar = '血糖数据不能为空';
    } else if (newResident.bloodSugar < 1.0 || newResident.bloodSugar > 35.0) {
      newErrors.bloodSugar = '血糖需在 1.0-35.0 mmol/L 之间';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const resetAddForm = () => {
    setNewResident({ 
      name: '', 
      age: 0, 
      gender: '男', 
      phone: '', 
      bloodPressure: '120/80', 
      bloodSugar: 5.0, 
      status: '健康', 
      medicalNotes: '' 
    });
    setErrors({});
  };

  const handleCreate = async () => {
    if (!isAdmin) return;
    if (!validateForm()) return;
    try {
      const residentId = `BH-${new Date().getFullYear()}-${Math.floor(Math.random() * 9000) + 1000}`;
      const statusMap: any = { '健康': 'HEALTHY', '预警': 'WARNING', '危险': 'DANGER' };
      const payload = { 
        ...newResident, 
        residentId,
        status: statusMap[newResident.status || '健康'] 
      };
      await api.createResident(payload);
      onLog('健康档案创建', `新建了居民 [${newResident.name}] 的健康档案 (ID: ${residentId})`);
      setIsAdding(false);
      resetAddForm();
      fetchResidents();
    } catch (e) {
      alert("创建失败，请确认后端连接正常。");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!isAdmin) return;
    if (window.confirm(`确定要删除居民 [${name}] 的健康档案吗？`)) {
      try {
        await api.deleteResident(id);
        setResidents(prev => prev.filter(r => r.id !== id));
        onLog('健康档案删除', `删除了居民 [${name}] 的档案`);
      } catch (e) {
        alert("删除失败");
      }
    }
  };

  const handleUpdate = async () => {
    if (!isAdmin || !selectedResident) return;
    try {
      const statusMap: any = { '健康': 'HEALTHY', '预警': 'WARNING', '危险': 'DANGER' };
      const payload = { 
        ...selectedResident, 
        status: statusMap[selectedResident.status] || selectedResident.status 
      };
      await api.updateResident(selectedResident.id, payload);
      fetchResidents();
      onLog('健康档案修改', `更新了居民 [${selectedResident.name}] 的档案`);
      setSelectedResident(null);
    } catch (e) {
      alert("更新失败");
    }
  };

  const handleEditClick = (resident: Resident) => {
    if (!isAdmin) {
      alert("您没有权限使用该功能");
      return;
    }
    setSelectedResident(resident);
  };

  const handleAiAnalysis = async (resident: Resident) => {
    setIsGeneratingAi(true);
    try {
      const content = await geminiService.generateHealthReport(resident);
      setAiReport({ content: content || '分析失败', residentName: resident.name });
      onLog('AI 健康分析', `为居民 [${resident.name}] 生成了 AI 健康报告`);
      
      // Also save the report to the system
      await api.createReport({
        title: `${resident.name} 的 AI 健康分析报告`,
        type: '健康画像',
        summary: content?.substring(0, 200) + '...',
        author: 'AI 智能引擎'
      });
    } catch (e: any) {
      alert(e.message || "AI 分析失败");
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const getStatusColor = (status: string) => {
    if (status === '健康') return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
    if (status === '预警') return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
    return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
  };

  const tablePadding = compactMode ? 'px-4 py-2' : 'px-6 py-5';

  return (
    <div className="p-8 space-y-6 max-w-full mx-auto w-full relative">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight dark:text-white">健康档案管理</h2>
          <p className="text-slate-500 text-sm mt-1">登记新居民或查询现有健康记录。</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => { resetAddForm(); setIsAdding(true); }}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-lg text-sm font-bold hover:brightness-110 shadow-lg shadow-primary/20 transition-all"
          >
            <span className="material-symbols-outlined text-lg">person_add</span>
            新增居民档案
          </button>
        )}
      </div>

      <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">姓名</label>
            <input type="text" placeholder="搜索姓名..." className="w-full text-sm rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white" value={filters.name} onChange={e => setFilters({...filters, name: e.target.value})} />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">性别</label>
            <select className="w-full text-sm rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white" value={filters.gender} onChange={e => setFilters({...filters, gender: e.target.value})}>
              <option value="">全部</option>
              <option value="男">男</option>
              <option value="女">女</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">年龄区间</label>
            <div className="flex items-center gap-2">
              <input type="number" placeholder="Min" className="w-full text-sm rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white" value={filters.minAge} onChange={e => setFilters({...filters, minAge: e.target.value})} />
              <input type="number" placeholder="Max" className="w-full text-sm rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white" value={filters.maxAge} onChange={e => setFilters({...filters, maxAge: e.target.value})} />
            </div>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">健康状态</label>
            <select className="w-full text-sm rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white" value={filters.status} onChange={e => setFilters({...filters, status: e.target.value})}>
              <option value="">全部</option>
              <option value="健康">健康</option>
              <option value="预警">预警</option>
              <option value="危险">危险</option>
            </select>
          </div>
          <div className="flex items-end">
             <button onClick={() => setFilters({ name: '', gender: '', status: '', minAge: '', maxAge: '' })} className="w-full h-[42px] text-xs font-bold text-slate-400 hover:text-primary transition-colors border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">清除筛选</button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1100px]">
              <thead className="bg-slate-50/50 dark:bg-slate-800/50">
                <tr>
                  <th className={`${tablePadding} text-[10px] font-black text-slate-400 uppercase tracking-widest`}>姓名/ID</th>
                  <th className={`${tablePadding} text-[10px] font-black text-slate-400 uppercase tracking-widest`}>性别/年龄</th>
                  <th className={`${tablePadding} text-[10px] font-black text-slate-400 uppercase tracking-widest`}>联系电话</th>
                  <th className={`${tablePadding} text-[10px] font-black text-slate-400 uppercase tracking-widest`}>体征数据</th>
                  <th className={`${tablePadding} text-[10px] font-black text-slate-400 uppercase tracking-widest`}>健康状态</th>
                  <th className={`${tablePadding} text-[10px] font-black text-slate-400 uppercase tracking-widest text-right`}>管理操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {residents.map((resident) => (
                  <tr key={resident.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                    <td className={tablePadding}>
                       <div className="flex items-center gap-3">
                          <div className="size-9 rounded-lg bg-primary/10 text-primary flex items-center justify-center font-black text-xs">{resident.initials}</div>
                          <div><p className="text-sm font-bold dark:text-white">{resident.name}</p><p className="text-[10px] text-slate-400 font-mono tracking-tighter">{resident.id}</p></div>
                       </div>
                    </td>
                    <td className={tablePadding + " text-sm text-slate-600 dark:text-slate-300"}>{resident.gender} · {resident.age}岁</td>
                    <td className={tablePadding + " text-sm text-slate-500 font-mono"}>{resident.phone}</td>
                    <td className={tablePadding}>
                      <div className="text-[11px] leading-tight dark:text-slate-400">
                         <p><span className="text-slate-400">血压:</span> <span className="font-bold text-primary">{resident.bloodPressure}</span></p>
                         <p><span className="text-slate-400">血糖:</span> <span className="font-bold text-blue-500">{resident.bloodSugar}</span></p>
                      </div>
                    </td>
                    <td className={tablePadding}>
                      <span className={`inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase ${getStatusColor(resident.status)}`}>{resident.status}</span>
                    </td>
                    <td className={tablePadding + " text-right"}>
                      <div className="flex items-center justify-end gap-1">
                        <button 
                          onClick={() => handleAiAnalysis(resident)} 
                          disabled={isGeneratingAi}
                          className="p-2 text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20 rounded-xl transition-all"
                          title="AI 智能分析"
                        >
                          <span className={`material-symbols-outlined text-lg ${isGeneratingAi ? 'animate-spin' : ''}`}>
                            {isGeneratingAi ? 'progress_activity' : 'auto_awesome'}
                          </span>
                        </button>
                        <button onClick={() => handleEditClick(resident)} className="p-2 text-primary hover:bg-primary/10 rounded-xl transition-all"><span className="material-symbols-outlined text-lg">edit</span></button>
                        {isAdmin && (
                          <button onClick={() => handleDelete(resident.id, resident.name)} className="p-2 text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-xl transition-all"><span className="material-symbols-outlined text-lg">delete</span></button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {isAdding && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl animate-in zoom-in duration-300 overflow-hidden">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50 dark:bg-slate-800/50">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-primary text-3xl">person_add</span>
                <h3 className="text-xl font-black dark:text-white">登记新居民健康档案</h3>
              </div>
              <button onClick={() => setIsAdding(false)} className="text-slate-400 hover:text-slate-600 transition-colors"><span className="material-symbols-outlined">close</span></button>
            </div>
            <div className="p-8 grid grid-cols-2 gap-6">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">姓名 *</label>
                <input 
                  type="text" 
                  placeholder="例: 张三" 
                  className={`w-full rounded-xl border ${errors.name ? 'border-red-500' : 'border-slate-200'} dark:border-slate-700 dark:bg-slate-800 dark:text-white text-sm`} 
                  value={newResident.name} 
                  onChange={e => { setNewResident({...newResident, name: e.target.value}); if(errors.name) setErrors({...errors, name: undefined}); }} 
                />
                {errors.name && <p className="text-[10px] text-red-500 font-bold">{errors.name}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">性别</label>
                <select className="w-full rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white text-sm" value={newResident.gender} onChange={e => setNewResident({...newResident, gender: e.target.value as any})}>
                  <option value="男">男</option>
                  <option value="女">女</option>
                </select>
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">年龄 *</label>
                <input 
                  type="number" 
                  className={`w-full rounded-xl border ${errors.age ? 'border-red-500' : 'border-slate-200'} dark:border-slate-700 dark:bg-slate-800 text-sm`} 
                  value={newResident.age} 
                  onChange={e => { setNewResident({...newResident, age: parseInt(e.target.value)}); if(errors.age) setErrors({...errors, age: undefined}); }}
                />
                {errors.age && <p className="text-[10px] text-red-500 font-bold">{errors.age}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">联系电话 *</label>
                <input 
                  type="text" 
                  placeholder="11位手机号" 
                  className={`w-full rounded-xl border ${errors.phone ? 'border-red-500' : 'border-slate-200'} dark:border-slate-700 dark:bg-slate-800 text-sm`} 
                  value={newResident.phone} 
                  onChange={e => { setNewResident({...newResident, phone: e.target.value}); if(errors.phone) setErrors({...errors, phone: undefined}); }}
                />
                {errors.phone && <p className="text-[10px] text-red-500 font-bold">{errors.phone}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">血压 (mmHg)</label>
                <input 
                  type="text" 
                  placeholder="120/80" 
                  className={`w-full rounded-xl border ${errors.bloodPressure ? 'border-red-500' : 'border-slate-200'} dark:border-slate-700 dark:bg-slate-800 text-sm`} 
                  value={newResident.bloodPressure} 
                  onChange={e => { setNewResident({...newResident, bloodPressure: e.target.value}); if(errors.bloodPressure) setErrors({...errors, bloodPressure: undefined}); }}
                />
                {errors.bloodPressure && <p className="text-[10px] text-red-500 font-bold">{errors.bloodPressure}</p>}
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">血糖 (mmol/L)</label>
                <input 
                  type="number" 
                  step="0.1" 
                  className={`w-full rounded-xl border ${errors.bloodSugar ? 'border-red-500' : 'border-slate-200'} dark:border-slate-700 dark:bg-slate-800 text-sm`} 
                  value={newResident.bloodSugar} 
                  onChange={e => { setNewResident({...newResident, bloodSugar: parseFloat(e.target.value)}); if(errors.bloodSugar) setErrors({...errors, bloodSugar: undefined}); }}
                />
                {errors.bloodSugar && <p className="text-[10px] text-red-500 font-bold">{errors.bloodSugar}</p>}
              </div>
              <div className="col-span-2 space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">医疗备注</label>
                <textarea rows={3} placeholder="如有过敏史或病史请注明..." className="w-full rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 text-sm p-4" value={newResident.medicalNotes} onChange={e => setNewResident({...newResident, medicalNotes: e.target.value})}></textarea>
              </div>
            </div>
            <div className="p-8 border-t dark:border-slate-800 bg-slate-50 dark:bg-slate-800/30 flex gap-4">
              <button onClick={() => setIsAdding(false)} className="flex-1 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl font-bold hover:bg-white dark:hover:bg-slate-800 transition-all">取消</button>
              <button onClick={handleCreate} className="flex-1 py-4 bg-primary text-white rounded-2xl font-black shadow-xl shadow-primary/20 hover:brightness-110 transition-all">保存并入库</button>
            </div>
          </div>
        </div>
      )}

      {selectedResident && isAdmin && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-md z-50 flex justify-end">
          <div className="w-full max-w-lg bg-white dark:bg-slate-900 h-full p-10 space-y-8 shadow-2xl animate-in slide-in-from-right duration-500 overflow-y-auto border-l border-slate-200 dark:border-slate-800">
             <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                   <div className="size-12 rounded-2xl bg-primary text-white flex items-center justify-center font-black">{selectedResident.initials}</div>
                   <div>
                      <h3 className="text-2xl font-black dark:text-white">{selectedResident.name}</h3>
                      <p className="text-slate-400 text-xs font-mono">{selectedResident.id}</p>
                   </div>
                </div>
                <button onClick={() => setSelectedResident(null)} className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl hover:bg-slate-100 transition-colors"><span className="material-symbols-outlined">close</span></button>
             </div>
             <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">姓名</label>
                   <input className="w-full rounded-xl text-sm border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white" value={selectedResident.name} onChange={e => setSelectedResident({...selectedResident, name: e.target.value})} />
                </div>
                <div className="space-y-1">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">健康状态</label>
                   <select className="w-full rounded-xl text-sm border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white" value={selectedResident.status} onChange={e => setSelectedResident({...selectedResident, status: e.target.value as any})}>
                    <option value="健康">健康</option>
                    <option value="预警">预警</option>
                    <option value="危险">危险</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">血压</label>
                  <input className="w-full rounded-xl text-sm border-slate-200 dark:border-slate-700 dark:bg-slate-800" value={selectedResident.bloodPressure} onChange={e => setSelectedResident({...selectedResident, bloodPressure: e.target.value})} />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">血糖</label>
                  <input type="number" step="0.1" className="w-full rounded-xl text-sm border-slate-200 dark:border-slate-700 dark:bg-slate-800" value={selectedResident.bloodSugar} onChange={e => setSelectedResident({...selectedResident, bloodSugar: parseFloat(e.target.value)})} />
                </div>
                <div className="space-y-1 col-span-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">医疗记录/备注</label>
                  <textarea className="w-full rounded-xl text-sm border-slate-200 dark:border-slate-700 dark:bg-slate-800 p-4" rows={6} value={selectedResident.medicalNotes} onChange={e => setSelectedResident({...selectedResident, medicalNotes: e.target.value})}></textarea>
                </div>
             </div>
             <div className="pt-4 space-y-3">
               <button onClick={handleUpdate} className="w-full py-4 bg-primary text-white font-black rounded-2xl shadow-xl shadow-primary/30 hover:brightness-110 transition-all">同步更新到云端</button>
               <button onClick={() => setSelectedResident(null)} className="w-full py-3 text-slate-400 font-bold hover:text-slate-600 transition-colors">放弃修改</button>
             </div>
          </div>
        </div>
      )}

      {/* AI Report Modal */}
      {aiReport && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-md z-[60] flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 w-full max-w-3xl max-h-[90vh] rounded-[40px] shadow-2xl animate-in zoom-in duration-300 flex flex-col overflow-hidden">
            <div className="p-8 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-800/30">
              <div className="flex items-center gap-4">
                <div className="size-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center">
                  <span className="material-symbols-outlined text-2xl">auto_awesome</span>
                </div>
                <div>
                  <h3 className="text-2xl font-black dark:text-white">AI 健康分析报告</h3>
                  <p className="text-xs text-slate-400 font-bold">针对居民 [${aiReport.residentName}] 的深度研判</p>
                </div>
              </div>
              <button onClick={() => setAiReport(null)} className="text-slate-400 hover:text-slate-600 transition-colors">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            
            <div className="p-10 overflow-y-auto flex-1">
              <div className="markdown-body prose dark:prose-invert max-w-none">
                <Markdown>{aiReport.content}</Markdown>
              </div>
            </div>

            <div className="p-8 border-t dark:border-slate-800 flex justify-end">
              <button 
                onClick={() => setAiReport(null)}
                className="bg-primary text-white px-10 py-4 rounded-2xl font-black shadow-xl shadow-primary/20 hover:brightness-110 transition-all"
              >
                确认并关闭
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isGeneratingAi && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[70] flex items-center justify-center">
          <div className="bg-white dark:bg-slate-900 p-10 rounded-[40px] shadow-2xl flex flex-col items-center gap-6 animate-in zoom-in duration-300">
            <div className="relative">
              <div className="size-20 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="material-symbols-outlined text-primary text-3xl animate-pulse">auto_awesome</span>
              </div>
            </div>
            <div className="text-center">
              <h4 className="text-xl font-black dark:text-white">AI 正在深度研判中</h4>
              <p className="text-sm text-slate-500 mt-2">正在分析健康指标并生成专业建议...</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HealthRecords;
