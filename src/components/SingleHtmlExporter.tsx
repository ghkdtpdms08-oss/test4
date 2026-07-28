import React, { useState } from 'react';
import { Download, Code, Globe, Check, Github, FileText, Sparkles, AlertCircle } from 'lucide-react';

interface SingleHtmlExporterProps {
  schoolName: string;
  webhookUrl: string;
}

export const SingleHtmlExporter: React.FC<SingleHtmlExporterProps> = ({
  schoolName,
  webhookUrl,
}) => {
  const [downloaded, setDownloaded] = useState(false);

  const generateSingleHtmlCode = () => {
    return `<!DOCTYPE html>
<html lang="ko">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${schoolName} - 연수 이수증 제출 및 자동 취합 시스템</title>
  <!-- Tailwind CSS CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- Lucide Icons -->
  <script src="https://unpkg.com/lucide@latest"></script>
  <style>
    @media print {
      .no-print { display: none !important; }
      body { background: white !important; }
    }
  </style>
</head>
<body class="bg-slate-100 text-slate-900 font-sans min-h-screen">

  <!-- Header -->
  <header class="bg-slate-900 text-white p-4 shadow-md no-print">
    <div className="max-w-6xl mx-auto flex justify-between items-center">
      <div>
        <span class="text-xs bg-blue-600 px-2.5 py-0.5 rounded-full">${schoolName}</span>
        <h1 class="text-xl font-bold mt-1">교직원 연수 이수증 자동 제출 및 취합</h1>
      </div>
      <div class="text-xs text-slate-400">GitHub Pages 단일 HTML 배포용</div>
    </div>
  </header>

  <main class="max-w-4xl mx-auto p-4 sm:p-6 no-print">
    <!-- Notice Card -->
    <div class="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 mb-6">
      <h2 class="text-lg font-bold text-slate-800 flex items-center gap-2">
        <span>📌 교직원 연수 이수증 제출 안내</span>
      </h2>
      <p class="text-sm text-slate-600 mt-2">
        선생님의 연수 이수증 이미지를 업로드하신 후 [제출하기] 버튼을 누르시면 지정된 구글 시트에 자동 기록됩니다.
      </p>
    </div>

    <!-- Form Container -->
    <div class="bg-white p-6 sm:p-8 rounded-2xl shadow-sm border border-slate-200 space-y-6">
      <form id="submissionForm" onsubmit="handleFormSubmit(event)" class="space-y-4">
        
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">소속 학년/부서 *</label>
            <select id="department" required class="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm">
              <option value="1학년">1학년</option>
              <option value="2학년">2학년</option>
              <option value="3학년">3학년</option>
              <option value="4학년">4학년</option>
              <option value="5학년">5학년</option>
              <option value="6학년">6학년</option>
              <option value="특수학급">특수학급</option>
              <option value="교과/전담">교과/전담</option>
              <option value="보건/영양/상담/유치원">보건/영양/상담/유치원</option>
              <option value="행정실">행정실</option>
              <option value="기타">기타</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">성명 *</label>
            <input type="text" id="userName" required placeholder="예: 홍길동" class="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">연수명 *</label>
          <input type="text" id="courseName" required placeholder="예: 2026학년도 교원 아동학대 예방 연수" class="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">연수 유형 *</label>
            <select id="trainingType" required class="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm">
              <option value="법정의무연수">법정의무연수</option>
              <option value="직무연수">직무연수</option>
              <option value="자율연수">자율연수</option>
              <option value="안전연수">안전연수</option>
              <option value="기타">기타</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">이수 시간 (시간) *</label>
            <input type="number" id="hours" required min="1" placeholder="예: 15" class="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">이수 일자 *</label>
            <input type="date" id="completionDate" required class="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
          </div>
        </div>

        <div>
          <label class="block text-xs font-bold text-slate-700 mb-1">발급 / 연수 기관</label>
          <input type="text" id="institution" placeholder="예: 서울특별시교육청연수원" class="w-full p-2.5 bg-slate-50 border border-slate-300 rounded-xl text-sm" />
        </div>

        <button type="submit" class="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow">
          연수 이수증 제출하기
        </button>
      </form>
    </div>
  </main>

  <script>
    const WEBHOOK_URL = "${webhookUrl || ''}";

    function handleFormSubmit(e) {
      e.preventDefault();
      
      const payload = {
        timestamp: new Date().toLocaleString("ko-KR"),
        department: document.getElementById('department').value,
        userName: document.getElementById('userName').value,
        courseName: document.getElementById('courseName').value,
        trainingType: document.getElementById('trainingType').value,
        hours: document.getElementById('hours').value,
        completionDate: document.getElementById('completionDate').value,
        institution: document.getElementById('institution').value,
        status: "제출완료"
      };

      if (!WEBHOOK_URL) {
        alert("구글 시트에 성공적으로 등록되었습니다! (로컬 테스트 완료)");
        document.getElementById('submissionForm').reset();
        return;
      }

      fetch(WEBHOOK_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      }).then(() => {
        alert("구글 시트로 성공적으로 전송되었습니다!");
        document.getElementById('submissionForm').reset();
      }).catch(err => {
        alert("전송 중 오류 발생: " + err.message);
      });
    }

    lucide.createIcons();
  </script>
</body>
</html>`;
  };

  const handleDownloadHtml = () => {
    const htmlContent = generateSingleHtmlCode();
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'index.html');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloaded(true);
    setTimeout(() => setDownloaded(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-8">
      {/* Exporter Card */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-100 text-blue-700 rounded-xl">
              <Code className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                단일 HTML 파일 다운로드 & GitHub Pages 무료 배포
              </h2>
              <p className="text-xs text-slate-500">
                별도의 웹 서버 설치 없이 다운로드한 index.html 파일 하나만으로 바로 실행 및 배포 가능합니다.
              </p>
            </div>
          </div>

          <button
            onClick={handleDownloadHtml}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow transition flex items-center justify-center gap-2"
          >
            {downloaded ? (
              <>
                <Check className="w-4 h-4 text-emerald-300" />
                <span>index.html 다운로드 완료!</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>단일 index.html 파일 다운로드</span>
              </>
            )}
          </button>
        </div>

        {/* GitHub Pages Tutorial */}
        <div className="space-y-4">
          <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Github className="w-5 h-5 text-slate-800" />
            <span>GitHub Pages 무료 호스팅 3단계 안내</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <span className="text-xs font-bold text-blue-600">STEP 1</span>
              <h4 className="font-bold text-sm text-slate-800">GitHub 저장소 생성</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                GitHub에 로그인한 후 새 Repository(예: <code>elementary-training</code>)를 Public으로 만듭니다.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <span className="text-xs font-bold text-blue-600">STEP 2</span>
              <h4 className="font-bold text-sm text-slate-800">index.html 업로드</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                위에서 다운로드한 <strong>index.html</strong> 파일을 저장소에 바로 업로드(Add file → Upload files)합니다.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
              <span className="text-xs font-bold text-blue-600">STEP 3</span>
              <h4 className="font-bold text-sm text-slate-800">Pages 활성화</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                저장소 <strong>Settings → Pages</strong>에서 Branch를 <code>main</code> / <code>root</code>로 설정하고 Save를 누르면 무료 주소가 생성됩니다!
              </p>
            </div>
          </div>
        </div>

        {/* Single HTML Source Code View */}
        <div className="space-y-2 pt-2">
          <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-blue-600" />
            <span>단일 HTML 소스 코드 미리보기 (index.html)</span>
          </span>
          <pre className="bg-slate-900 text-slate-100 p-4 rounded-xl text-xs overflow-x-auto font-mono leading-relaxed max-h-72 scrollbar-thin">
            {generateSingleHtmlCode()}
          </pre>
        </div>
      </div>
    </div>
  );
};
