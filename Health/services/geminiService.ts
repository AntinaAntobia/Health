
import { GoogleGenAI } from "@google/genai";
import { Resident } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const geminiService = {
  async generateHealthReport(resident: Resident) {
    const prompt = `
      你是一位专业的社区健康管理专家。请根据以下居民的体检数据生成一份详细的健康分析报告。
      
      居民信息：
      姓名：${resident.name}
      性别：${resident.gender}
      年龄：${resident.age}
      血压：${resident.bloodPressure} mmHg
      血糖：${resident.bloodSugar} mmol/L
      健康状态：${resident.status}
      医疗备注：${resident.medicalNotes || '无'}
      
      请从以下三个维度进行分析，并以 Markdown 格式输出：
      1. 风险评估：分析当前指标是否存在风险，并给出风险等级（低、中、高）。
      2. 饮食建议：针对其身体状况给出具体的饮食指导。
      3. 运动处方：建议适合其年龄和身体状况的运动方式及频率。
      
      请保持语气专业且富有同理心。
    `;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw new Error("AI 报告生成失败，请检查网络或 API 配置。");
    }
  }
};
