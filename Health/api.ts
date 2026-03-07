
// 离线保护机制
let IS_BACKEND_REACHABLE = true;
let FAILED_ATTEMPTS = 0;
const MAX_RETRIES = 1;
const BASE_URL = 'http://localhost:8080/api';

const getStoredData = (key: string, defaultVal: any) => {
  try {
    const saved = localStorage.getItem(`binhai_${key}`);
    return saved ? JSON.parse(saved) : defaultVal;
  } catch (e) {
    return defaultVal;
  }
};

const setStoredData = (key: string, val: any) => {
  localStorage.setItem(`binhai_${key}`, JSON.stringify(val));
};

const mockStore: any = {
  get logs() { return getStoredData('logs', []); },
  set logs(v) { setStoredData('logs', v); },
  get residents() { 
    return getStoredData('residents', [
      { residentId: 'BH-2023-0842', name: '李正华', gender: '男', age: 68, phone: '13812345678', bloodPressure: '128/82', bloodSugar: 5.8, status: 'HEALTHY', lastUpdate: '2023-11-24' },
      { residentId: 'BH-2023-1095', name: '陈云', gender: '女', age: 72, phone: '13988887777', bloodPressure: '145/95', bloodSugar: 7.2, status: 'WARNING', lastUpdate: '2023-11-20' },
      { residentId: 'BH-2023-0122', name: '王树人', gender: '男', age: 81, phone: '13700001111', bloodPressure: '165/105', bloodSugar: 12.1, status: 'DANGER', lastUpdate: '2023-11-25' },
    ]); 
  },
  set residents(v) { setStoredData('residents', v); },
  get reports() {
    return getStoredData('reports', [
      { id: 1, title: '2024年Q3滨海市慢病统计报告', type: '慢病监控', date: '2024-10-15', author: '系统自动生成', summary: '针对滨海市中老年居民的高血压和糖尿病患病率进行了深度分析。针对滨海市中老年居民的高血压和糖尿病患病率进行了深度分析，发现发病率较去年下降了2.5%。', status: 'COMPLETED' },
      { id: 2, title: '季节性流感流行风险预测', type: '流行病预防', date: '2024-10-18', author: '张劲松', summary: '结合气温变化趋势预测下月流感爆发概率。结合气温变化趋势预测下月流感爆发概率，建议加强社区疫苗接种宣传。', status: 'COMPLETED' }
    ]);
  },
  set reports(v) { setStoredData('reports', v); },
  get audits() {
    return getStoredData('audits', [
      { id: 1, checkPoint: '数据库加密协议校验', severity: 'HIGH', targetSystem: '核心档案库', lastChecked: '2024-10-20', status: 'RESOLVED' },
      { id: 2, checkPoint: '异常IP登录频次检测', severity: 'MEDIUM', targetSystem: '网关防火墙', lastChecked: '2024-10-21', status: 'OPEN' }
    ]);
  },
  set audits(v) { setStoredData('audits', v); },
  get users() {
    return getStoredData('users', [
      { id: 1, username: 'admin', fullName: '长大山', email: 'zhang.js@binhai.gov', role: 'ADMIN', online: true }
    ]);
  },
  set users(v) { setStoredData('users', v); }
};

export const api = {
  get isOffline() { return !IS_BACKEND_REACHABLE; },

  async request(endpoint: string, options: RequestInit = {}) {
    if (!IS_BACKEND_REACHABLE && FAILED_ATTEMPTS >= MAX_RETRIES) {
      return this.handleMock(endpoint, options);
    }

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 2000);
      const response = await fetch(`${BASE_URL}${endpoint}`, {
        ...options,
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', ...options.headers },
      });
      clearTimeout(timeoutId);
      if (response.ok) {
        IS_BACKEND_REACHABLE = true;
        FAILED_ATTEMPTS = 0;
        return response.status !== 204 ? response.json() : null;
      }
    } catch (err) {
      FAILED_ATTEMPTS++;
      if (FAILED_ATTEMPTS >= MAX_RETRIES) IS_BACKEND_REACHABLE = false;
    }
    return this.handleMock(endpoint, options);
  },

  async handleMock(endpoint: string, options: RequestInit) {
    const method = options.method || 'GET';
    const body = options.body ? JSON.parse(options.body as string) : null;

    if (endpoint.startsWith('/auth/login')) {
      const user = mockStore.users.find((u: any) => u.username === body.username);
      if (user && (body.password === '123456' || body.password === 'user123')) return user;
      throw new Error('用户名或密码错误');
    }

    if (method === 'GET') {
      if (endpoint.includes('/residents')) return mockStore.residents;
      if (endpoint.startsWith('/reports')) return mockStore.reports;
      if (endpoint.startsWith('/audits')) return mockStore.audits;
      if (endpoint.startsWith('/users')) return mockStore.users;
      if (endpoint.startsWith('/logs')) return mockStore.logs;
    }

    if (method === 'POST') {
      if (endpoint === '/residents') {
        const newResident = { ...body, lastUpdate: new Date().toISOString().split('T')[0] };
        mockStore.residents = [...mockStore.residents, newResident];
        return newResident;
      }
      if (endpoint === '/users') {
        const newUser = { ...body, id: Math.floor(Math.random() * 1000) };
        mockStore.users = [...mockStore.users, newUser];
        return newUser;
      }
      if (endpoint === '/logs') {
        mockStore.logs = [body, ...mockStore.logs];
        return body;
      }
      if (endpoint === '/reports') {
        const newReport = { 
          ...body, 
          id: Math.floor(Math.random() * 10000), 
          date: new Date().toISOString().split('T')[0],
          status: 'COMPLETED'
        };
        mockStore.reports = [...mockStore.reports, newReport];
        return newReport;
      }
    }

    if (method === 'PUT') {
      if (endpoint.startsWith('/residents/')) {
        const id = endpoint.split('/').pop();
        mockStore.residents = mockStore.residents.map((r: any) => 
          (r.residentId === id || String(r.id) === String(id)) ? { ...r, ...body } : r
        );
        return body;
      }
      if (endpoint.startsWith('/users/')) {
        const id = endpoint.split('/').pop();
        mockStore.users = mockStore.users.map((u: any) => 
          String(u.id) === String(id) ? { ...u, ...body } : u
        );
        return body;
      }
    }

    if (method === 'DELETE') {
      if (endpoint === '/logs') {
        mockStore.logs = [];
        return null;
      }
      if (endpoint.startsWith('/logs/')) {
        const ts = decodeURIComponent(endpoint.split('/').pop() || '');
        mockStore.logs = mockStore.logs.filter((l: any) => l.timestamp !== ts);
        return null;
      }
      if (endpoint.startsWith('/residents/')) {
        const id = endpoint.split('/').pop();
        mockStore.residents = mockStore.residents.filter((r: any) => (r.residentId !== id && String(r.id) !== String(id)));
        return null;
      }
    }

    return [];
  },

  resetConnection() {
    IS_BACKEND_REACHABLE = true;
    FAILED_ATTEMPTS = 0;
  },

  login: (credentials: any) => api.request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  getResidents: (params?: any) => api.request('/residents', { method: 'GET' }),
  getReports: () => api.request('/reports', { method: 'GET' }),
  getAudits: () => api.request('/audits', { method: 'GET' }),
  getLogs: () => api.request('/logs', { method: 'GET' }),
  addLog: (log: any) => api.request('/logs', { method: 'POST', body: JSON.stringify(log) }),
  getUsers: () => api.request('/users', { method: 'GET' }),
  
  createResident: (payload: any) => api.request('/residents', { method: 'POST', body: JSON.stringify(payload) }),
  updateResident: (id: string | number, payload: any) => api.request(`/residents/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteResident: (id: string | number) => api.request(`/residents/${id}`, { method: 'DELETE' }),
  clearLogs: () => api.request('/logs', { method: 'DELETE' }),
  deleteLog: (timestamp: string) => api.request(`/logs/${encodeURIComponent(timestamp)}`, { method: 'DELETE' }),
  createUser: (payload: any) => api.request('/users', { method: 'POST', body: JSON.stringify(payload) }),
  createReport: (payload: any) => api.request('/reports', { method: 'POST', body: JSON.stringify(payload) }),
};
