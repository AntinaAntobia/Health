
import React, { useState, useRef, useEffect } from 'react';
import { LogEntry } from '../types';
import { GoogleGenAI, Type } from "@google/genai";
import { api } from '../api';

interface DashboardProps {
  logs: LogEntry[];
  userRole: string;
}

interface Message {
  role: 'user' | 'model';
  parts: any[];
  isError?: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ logs, userRole }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', parts: [{ text: '您好！我是滨海健康 AI 助手。我已经连接至系统核心数据库，您可以询问我关于居民健康、系统统计或安全审计的问题。' }] }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  
  const [stats, setStats] = useState({
    residents: 0,
    reports: 0,
    audits: 0
  });

  useEffect(() => {
    const fetchData = async () => {
      const [r, rep, aud] = await Promise.all([
        api.getResidents(),
        api.getReports(),
        api.getAudits()
      ]);
      setStats({
        residents: r.length,
        reports: rep.length,
        audits: aud.length
      });
    };
    fetchData();
  }, []);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userText = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', parts: [{ text: userText }] }]);
    setIsTyping(true);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: [...messages, { role: 'user', parts: [{ text: userText }] }].map(m => ({ role: m.role, parts: m.parts })),
        config: { systemInstruction: '你是一个专业的医疗健康数据分析师。' }
      });
      setMessages(prev => [...prev, { role: 'model', parts: [{ text: response.text }] }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', isError: true, parts: [{ text: 'AI 请求失败，请检查密钥。' }] }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto w-full flex flex-col gap-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
        {[
          { label: '系统登记居民', value: stats.residents, icon: 'person_add' },
          { label: '分析报告', value: stats.reports, icon: 'analytics' },
          { label: '活跃安全审计', value: stats.audits, icon: 'security' },
          { label: 'AI 引擎状态', value: process.env.API_KEY ? '连接正常' : '待授权', icon: 'vpn_key' },
        ].map((stat, idx) => (
          <div key={idx} className="bg-white dark:bg-[#151a21] p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm relative overflow-hidden">
             <span className="material-symbols-outlined absolute right-4 top-4 text-4xl opacity-10">{stat.icon}</span>
             <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">{stat.label}</p>
             <p className="text-slate-900 dark:text-white text-3xl font-black mt-2">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white dark:bg-[#151a21] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col h-[550px] overflow-hidden">
            <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/30 dark:bg-transparent">
              {messages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed ${m.role === 'user' ? 'bg-primary text-white rounded-tr-none' : 'bg-white dark:bg-slate-800 dark:text-slate-200 border border-slate-100 dark:border-slate-700 rounded-tl-none'}`}>
                    {m.parts.find(p => p.text)?.text}
                  </div>
                </div>
              ))}
              {isTyping && <div className="text-xs text-slate-400 animate-pulse">AI 正在思考中...</div>}
              <div ref={chatEndRef} />
            </div>
            <form onSubmit={handleSendMessage} className="p-4 border-t dark:border-slate-800 flex gap-3">
              <input value={input} onChange={e => setInput(e.target.value)} placeholder="询问健康档案的数据..." className="flex-1 px-5 py-3 bg-slate-100 dark:bg-slate-800 rounded-xl outline-none" />
              <button type="submit" className="bg-primary text-white p-3 rounded-xl"><span className="material-symbols-outlined">send</span></button>
            </form>
        </div>
        <div className="space-y-4">
          <h3 className="text-lg font-bold dark:text-white px-2">最近审计日志</h3>
          <div className="bg-white dark:bg-[#151a21] rounded-3xl border border-slate-200 dark:border-slate-800 p-4 h-[470px] overflow-y-auto custom-scrollbar space-y-3">
             {logs.slice(0, 10).map((log, i) => (
               <div key={i} className="text-xs p-3 bg-slate-50 dark:bg-slate-800/30 rounded-xl border border-slate-100 dark:border-slate-700">
                  <p className="text-slate-400 mb-1">{log.timestamp}</p>
                  <p className="font-bold dark:text-white">{log.actionType}</p>
                  <p className="text-slate-500 mt-1 line-clamp-1">{log.description}</p>
               </div>
             ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
