
import React, { useState, useEffect } from 'react';
import { api } from '../api';

interface UserManagementProps {
  isAdmin: boolean;
  onLog: (action: string, desc: string) => void;
  currentUser: any;
  onUserUpdate: (updatedUser: any) => void;
}

const UserManagement: React.FC<UserManagementProps> = ({ isAdmin, onLog, currentUser, onUserUpdate }) => {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showRenameModal, setShowRenameModal] = useState(false);
  const [newName, setNewName] = useState(currentUser?.fullName || '');
  const [newUser, setNewUser] = useState({ fullName: '', username: '', email: '', role: 'SUPPORT', password: 'user123' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await api.getUsers();
      setUsers(data);
    } catch (e) {
      console.error("加载账户列表失败", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) fetchUsers();
  }, [isAdmin]);

  const handleRenameSelf = async () => {
    if (!newName.trim()) return alert("姓名不能为空");
    const oldName = currentUser.fullName;
    try {
      const updatedUser = { ...currentUser, fullName: newName };
      
      // Persist to backend/mock
      await api.request(`/users/${currentUser.id || 1}`, { 
        method: 'PUT', 
        body: JSON.stringify(updatedUser) 
      });
      
      // Update global user state in App.tsx
      onUserUpdate(updatedUser);
      
      // This log will now use the NEW name because addLog in App.tsx reads the updated state
      onLog('信息变更', `管理员 [${oldName}] 已更名为 [${newName}]，系统全局显示已同步。`);
      
      setShowRenameModal(false);
      fetchUsers(); 
    } catch (e) {
      alert("更名失败");
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    try {
      const created = await api.createUser(newUser);
      setUsers([created, ...users]);
      onLog('用户创建', `新建了系统账户: ${created.fullName}`);
      setShowAddModal(false);
      setNewUser({ fullName: '', username: '', email: '', role: 'SUPPORT', password: 'user123' });
    } catch (e) {
      alert("创建用户失败");
    }
  };

  return (
    <div className="p-8 space-y-8 max-w-7xl mx-auto w-full">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-black dark:text-white">系统账户管理</h2>
          <p className="text-sm text-slate-500 mt-1">修改个人显示姓名或管理团队成员权限。</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={() => { setNewName(currentUser.fullName); setShowRenameModal(true); }}
            className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:bg-slate-50 transition-all active:scale-95"
          >
            <span className="material-symbols-outlined">badge</span>
            重命名我的账号
          </button>
          {isAdmin && (
            <button 
              onClick={() => setShowAddModal(true)} 
              className="bg-primary text-white px-6 py-2 rounded-xl font-bold flex items-center gap-2 hover:brightness-110 shadow-lg shadow-primary/20 transition-all active:scale-95"
            >
              <span className="material-symbols-outlined">person_add</span>
              新增账户
            </button>
          )}
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-20 text-center"><div className="animate-spin h-8 w-8 border-b-2 border-primary mx-auto"></div></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50 dark:bg-gray-800/50 text-[11px] uppercase tracking-wider text-gray-400 font-bold">
                <tr>
                  <th className="px-6 py-4">显示名称</th>
                  <th className="px-6 py-4">系统权限</th>
                  <th className="px-6 py-4 font-mono">ID / 账号</th>
                  <th className="px-6 py-4 text-right">管理</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/20 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="size-9 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold text-sm">
                          {user.fullName?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="text-sm font-bold dark:text-white">
                            {user.fullName}
                            {user.username === currentUser?.username && (
                              <span className="ml-2 px-1.5 py-0.5 bg-primary/20 text-primary text-[10px] rounded uppercase font-black">当前登录</span>
                            )}
                          </p>
                          <p className="text-[10px] text-gray-400 font-mono">{user.email || 'sys-default@binhai.gov'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase ${user.role === 'ADMIN' ? 'bg-red-100 text-red-600' : 'bg-blue-100 text-blue-600'}`}>
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-mono text-slate-500">
                      {user.username}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {isAdmin && user.username !== 'admin' && (
                        <button 
                          onClick={() => alert('权限不足')} 
                          className="text-gray-300 hover:text-red-500 transition-colors"
                        >
                          <span className="material-symbols-outlined text-lg">block</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showRenameModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center gap-3">
              <span className="material-symbols-outlined text-primary">edit_note</span>
              <h3 className="text-lg font-bold dark:text-white">重命名系统身份</h3>
            </div>
            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-500">修改后，系统日志和导航栏将立即更新您的显示名称。</p>
              <div>
                <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">新显示名称</label>
                <input 
                  type="text" 
                  value={newName} 
                  onChange={e => setNewName(e.target.value)} 
                  className="w-full rounded-xl border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-white p-3 font-bold"
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button onClick={() => setShowRenameModal(false)} className="flex-1 py-3 border rounded-xl dark:border-slate-700 dark:text-white font-bold text-sm">取消</button>
                <button onClick={handleRenameSelf} className="flex-1 py-3 bg-primary text-white font-bold rounded-xl shadow-lg shadow-primary/20">确认同步</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagement;
