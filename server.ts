import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload size limit for image uploads
  app.use(express.json({ limit: '15mb' }));

  // Shared Gemini client instance
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });

  // API 1: Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // API 2: Gemini OCR for Certificate Image Extraction
  app.post('/api/ocr', async (req, res) => {
    try {
      const { imageBase64, mimeType } = req.body;

      if (!imageBase64) {
        return res.status(400).json({
          success: false,
          error: '이수증 이미지 데이터가 제공되지 않았습니다.',
        });
      }

      const cleanMimeType = mimeType || 'image/png';
      // Remove header prefix if present
      const cleanBase64 = imageBase64.replace(/^data:[^;]+;base64,/, '');

      const promptText = `
다음은 대한민국 초등학교 교직원의 연수 이수증(또는 이수 확인증, 수료증) 이미지입니다.
이미지 내의 글자를 OCR 분석하여 다음 정보들을 정확하게 추출하세요.

[추출 항목]
1. courseName: 연수명 (예: "아동학대 예방 및 신고의무자 연수", "초등 수업 혁신 직무연수")
2. hours: 이수 시간 (예: "15", "15시간", "2")
3. completionDate: 이수 일자 (가능한 YYYY-MM-DD 형식, 예: "2026-05-20")
4. userName: 성명 / 이수한 선생님 이름 (예: "홍길동")
5. trainingType: 연수 유형 ("법정의무연수", "직무연수", "자율연수", "안전연수", "기타" 중 선택)
   - 법정의무연수 예: 아동학대예방, 장애인식개선, 청렴, 성희롱예방, 개인정보보호, 학교폭력예방 등
   - 안전연수 예: 심폐소생술(CPR), 소방안전, 재난안전 등
   - 직무연수 예: 15시간/30시간/60시간 직무연수
   - 자율연수 예: 원격자율연수
6. institution: 발급/연수 기관 (예: "서울특별시교육청연수원", "중앙교육연수원", "EBS원격교육연수원")

확인할 수 없는 정보는 빈 문자열("")로 입력하세요.
`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMimeType,
                data: cleanBase64,
              },
            },
            {
              text: promptText,
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              courseName: { type: Type.STRING, description: '연수명' },
              hours: { type: Type.STRING, description: '이수 시간' },
              completionDate: { type: Type.STRING, description: '이수 일자' },
              userName: { type: Type.STRING, description: '성명' },
              trainingType: { type: Type.STRING, description: '연수 유형' },
              institution: { type: Type.STRING, description: '발급 기관명' },
            },
          },
        },
      });

      const extractedText = response.text || '{}';
      let parsedData;
      try {
        parsedData = JSON.parse(extractedText);
      } catch (parseErr) {
        console.error('JSON parse error from OCR response:', parseErr);
        parsedData = {};
      }

      return res.json({
        success: true,
        data: parsedData,
      });
    } catch (err: any) {
      console.error('Gemini OCR API Error:', err);
      return res.status(500).json({
        success: false,
        error: err.message || 'AI 연수증 분석 도중 오류가 발생했습니다.',
      });
    }
  });

  // API 3: Proxy request to Google Apps Script Webhook
  app.post('/api/sheets-proxy', async (req, res) => {
    try {
      const { webhookUrl, payload } = req.body;

      if (!webhookUrl || !webhookUrl.startsWith('https://script.google.com/')) {
        return res.status(400).json({
          success: false,
          error: '유효한 Google Apps Script Webhook URL이 필요합니다.',
        });
      }

      // Forward request to Google Apps Script Webhook
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const responseText = await response.text();
      return res.json({
        success: true,
        message: '구글 시트 전송 완료',
        rawResponse: responseText,
      });
    } catch (err: any) {
      console.error('Google Sheets Proxy Error:', err);
      return res.status(500).json({
        success: false,
        error: '구글 시트 전송 중 오류가 발생했습니다: ' + err.message,
      });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
