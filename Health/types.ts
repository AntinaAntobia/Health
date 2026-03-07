
export enum ViewType {
  LOGIN = 'LOGIN',
  DASHBOARD = 'DASHBOARD',
  HEALTH_RECORDS = 'HEALTH_RECORDS',
  SYSTEM_LOGS = 'SYSTEM_LOGS',
  USER_MANAGEMENT = 'USER_MANAGEMENT',
  ANALYSIS_REPORTS = 'ANALYSIS_REPORTS',
  SECURITY_AUDIT = 'SECURITY_AUDIT',
  SETTINGS = 'SETTINGS'
}

export interface Resident {
  id: string;
  name: string;
  gender: '男' | '女';
  age: number;
  phone: string;
  bloodPressure: string;
  bloodSugar: number;
  initials: string;
  status: '健康' | '预警' | '危险';
  lastUpdate: string;
  medicalNotes?: string;
}

export interface LogEntry {
  timestamp: string;
  userId: string;
  initials: string;
  actionType: string;
  description: string;
  ipAddress: string;
  status: '成功' | '已拦截';
}

export interface AnalysisReport {
  id: number;
  title: string;
  type: string;
  date: string;
  author: string;
  summary: string;
  status: 'COMPLETED' | 'PENDING';
}

export interface SecurityAudit {
  id: number;
  checkPoint: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  targetSystem: string;
  lastChecked: string;
  status: 'RESOLVED' | 'OPEN';
}

declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}
