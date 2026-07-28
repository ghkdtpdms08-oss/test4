import React, { useState } from 'react';
import {
  FileCode,
  Copy,
  Check,
  ExternalLink,
  Info,
  Server,
  Layers,
  Sparkles,
  Database,
  Globe,
} from 'lucide-react';

interface GasGuideModalProps {
  schoolName: string;
  webhookUrl: string;
  onSaveWebhookUrl: (url: string, school: string) => void;
}

export const GasGuideModal: React.FC<GasGuideModalProps> = ({
  schoolName,
  webhookUrl,
  onSaveWebhookUrl,
}) => {
  const [copiedScript, setCopiedScript] = useState(false);
  const [inputUrl, setInputUrl] = useState(webhookUrl);
  const [inputSchool, setInputSchool] = useState(schoolName);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const googleAppsScriptCode = `/**
 * 초등학교 교직원 연수 이수증 자동 취합 Google Apps Script
 * 구글 시트에 이 코드 스크립트를 붙여넣은 뒤 [배포] -> [새 배포] -> [웹 앱]으로 생성하세요.
 */

function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    
    // 시트 헤더가 없으면 자동 생성
    if (sheet.getLastRow() === 0) {
      sheet.appendRow([
        "제출시각",
        "소속부서",
        "성명",
        "연수명",
        "이수시간",
        "연수유형",
        "이수일자",
        "발급기관",
        "비고",
        "상태"
      ]);
      // 헤더 스타일 적용 (파란색 배경)
      sheet.getRange("A1:J1").setBackground("#1e40af").setFontColor("#ffffff").setFontWeight("bold");
    }

    var data = JSON.parse(e.postData.contents);

    // 데이터 한 행 추가
    sheet.appendRow([
      data.timestamp || new Date().toLocaleString("ko-KR"),
      data.department || "",
      data.userName || "",
      data.courseName || "",
      data.hours || 0,
      data.trainingType || "",
      data.completionDate || "",
      data.institution || "",
      data.notes || "",
      data.status || "제출완료"
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ "status": "success", "message": "성공적으로 구글 시트에 저장되었습니다." }))
      .setMimeType(ContentService.MimeType.JSON);

  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ "status": "error", "message": err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
`;

  const handleCopyScript = () => {
    navigator.clipboard.writeText(googleAppsScriptCode);
    setCopiedScript(true);
    setTimeout(() => setCopiedScript(false), 2500);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveWebhookUrl(inputUrl.trim(), inputSchool.trim() || '서울초등학교');
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-8">
      {/* Settings Form Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-5">
          <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
            <Server className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              구글 시트 연동 및 학교 기본 설정
            </h2>
            <p className="text-xs text-slate-500">
              Google Apps Script 웹앱 Webhook URL을 등록하면 제출 즉시 구글 시트에 실시간으로 기록됩니다.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                학교명
              </label>
              <input
                type="text"
                value={inputSchool}
                onChange={(e) => setInputSchool(e.target.value)}
                placeholder="예: 서울초등학교"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
                required
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Google Apps Script Webhook URL
              </label>
              <input
                type="url"
                value={inputUrl}
                onChange={(e) => setInputUrl(e.target.value)}
                placeholder="https://script.google.com/macros/s/.../exec"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none font-mono text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-slate-400">
              * URL을 설정하지 않더라도 웹앱 내 로컬 저장 및 엑셀 다운로드는 기본 지원됩니다.
            </span>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow transition flex items-center gap-2"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>설정 저장 완료!</span>
                </>
              ) : (
                <span>설정 저장하기</span>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Step-by-Step GAS Tutorial */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Database className="w-5 h-5 text-emerald-600" />
          <span>구글 시트(Apps Script) 연동 4단계 가이드</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Step 1 */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                1
              </span>
              <h4 className="font-bold text-sm text-slate-800">구글 시트 생성 및 앱스 크립트 열기</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed pl-8">
              Google Drive에서 새 구글 시트(Google Sheets)를 만듭니다.<br />
              상단 메뉴에서 <strong className="text-blue-700">[확장 프로그램] → [Apps Script]</strong>를 클릭합니다.
            </p>
          </div>

          {/* Step 2 */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                2
              </span>
              <h4 className="font-bold text-sm text-slate-800">Apps Script 코드 붙여넣기</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed pl-8">
              기존 코드를 모두 지우고, 아래의 <strong>Google Apps Script 복사</strong> 버튼을 눌러
              코드창에 그대로 붙여넣은 후 저장(Ctrl + S)합니다.
            </p>
          </div>

          {/* Step 3 */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                3
              </span>
              <h4 className="font-bold text-sm text-slate-800">웹 앱으로 배포하기 (Web App)</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed pl-8">
              우측 상단 <strong>[배포] → [새 배포]</strong> 클릭 후 톱니바퀴에서 <strong>[웹 앱]</strong>을 선택합니다.<br />
              - 다음 사용자로 실행: <strong>나(Me)</strong><br />
              - 액세스 권한이 있는 사용자: <strong>모든 사용자(Anyone)</strong>
            </p>
          </div>

          {/* Step 4 */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 bg-blue-600 text-white rounded-full flex items-center justify-center text-xs font-bold">
                4
              </span>
              <h4 className="font-bold text-sm text-slate-800">Webhook URL 복사 및 등록</h4>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed pl-8">
              배포 완료 후 생성된 <strong>웹 앱 URL</strong> (https://script.google.com/...)을 복사하여
              상단의 Webhook URL 입력란에 붙여넣고 저장하세요.
            </p>
          </div>
        </div>

        {/* Code Snippet Container */}
        <div className="space-y-2 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <FileCode className="w-4 h-4 text-blue-600" />
              <span>Google Apps Script 코드 (Code.gs)</span>
            </span>

            <button
              onClick={handleCopyScript}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg border border-blue-200 transition"
            >
              {copiedScript ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>복사되었습니다!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Google Apps Script 코드 복사</span>
                </>
              )}
            </button>
          </div>

          <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs overflow-x-auto font-mono leading-relaxed max-h-80 scrollbar-thin">
            {googleAppsScriptCode}
          </pre>
        </div>
      </div>

      {/* Gemini API Key Guide */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-3">
        <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-500" />
          <span>Gemini AI API Key 안내 (자동 발급 지원)</span>
        </h3>
        <p className="text-xs text-slate-600 leading-relaxed">
          본 웹앱은 Google AI Studio 환경에서 <strong className="text-slate-800">GEMINI_API_KEY</strong>가
          서버 측에 안전하게 자동으로 제공됩니다. 별도의 API 키 입력 없이 이수증 이미지를 업로드하시면 즉시
          Gemini 3.6 Flash 모델을 이용하여 높은 정확도로 텍스트를 추출합니다.
        </p>
      </div>
    </div>
  );
};
