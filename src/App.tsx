import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { SubmissionForm } from './components/SubmissionForm';
import { CertificateModal } from './components/CertificateModal';
import { AdminDashboard } from './components/AdminDashboard';
import { GasGuideModal } from './components/GasGuideModal';
import { SingleHtmlExporter } from './components/SingleHtmlExporter';
import { CertificateSubmission } from './types';
import { INITIAL_MOCK_SUBMISSIONS } from './data/mockSubmissions';
import { CheckCircle2, AlertCircle } from 'lucide-react';

export default function App() {
  // Local storage keys
  const STORAGE_KEY = 'elementary_training_submissions_v1';
  const SCHOOL_KEY = 'elementary_training_school_v1';
  const WEBHOOK_KEY = 'elementary_training_webhook_v1';

  // State
  const [submissions, setSubmissions] = useState<CertificateSubmission[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error('Failed to parse saved submissions:', e);
      }
    }
    return INITIAL_MOCK_SUBMISSIONS;
  });

  const [schoolName, setSchoolName] = useState<string>(() => {
    return localStorage.getItem(SCHOOL_KEY) || '서울초등학교';
  });

  const [webhookUrl, setWebhookUrl] = useState<string>(() => {
    return localStorage.getItem(WEBHOOK_KEY) || '';
  });

  const [activeTab, setActiveTab] = useState<
    'submit' | 'dashboard' | 'guide' | 'export'
  >('submit');

  const [selectedCertificate, setSelectedCertificate] =
    useState<CertificateSubmission | null>(null);

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Save submissions to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(submissions));
  }, [submissions]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleSaveSettings = (newUrl: string, newSchool: string) => {
    setWebhookUrl(newUrl);
    setSchoolName(newSchool);
    localStorage.setItem(WEBHOOK_KEY, newUrl);
    localStorage.setItem(SCHOOL_KEY, newSchool);
    showToast('학교명 및 Google Sheets Webhook URL 설정이 저장되었습니다.');
  };

  const handleNewSubmission = (newSub: CertificateSubmission) => {
    setSubmissions((prev) => [newSub, ...prev]);
    setSelectedCertificate(newSub);
    showToast('연수 이수증이 성공적으로 제출되었습니다!');
  };

  const handleDeleteSubmission = (id: string) => {
    setSubmissions((prev) => prev.filter((item) => item.id !== id));
    showToast('제출 내역이 삭제되었습니다.');
  };

  const handleSyncAllToSheets = async () => {
    if (!webhookUrl || !webhookUrl.startsWith('https://script.google.com/')) {
      alert('설정 페이지에서 유효한 Google Apps Script Webhook URL을 먼저 입력해 주세요.');
      setActiveTab('guide');
      return;
    }

    let successCount = 0;
    for (const sub of submissions) {
      try {
        await fetch('/api/sheets-proxy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            webhookUrl,
            payload: sub,
          }),
        });
        successCount++;
      } catch (err) {
        console.error('Batch sync item error:', err);
      }
    }

    showToast(`총 ${successCount}건의 데이터가 구글 시트로 동기화되었습니다.`);
  };

  return (
    <div className="min-h-screen bg-slate-100 font-sans text-slate-900 flex flex-col">
      {/* Top Navbar */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        schoolName={schoolName}
        webhookUrl={webhookUrl}
        onOpenSettings={() => setActiveTab('guide')}
        submissionCount={submissions.length}
      />

      {/* Main Active Tab Body */}
      <main className="flex-1 pb-16">
        {activeTab === 'submit' && (
          <SubmissionForm
            schoolName={schoolName}
            webhookUrl={webhookUrl}
            onSubmitSuccess={handleNewSubmission}
          />
        )}

        {activeTab === 'dashboard' && (
          <AdminDashboard
            submissions={submissions}
            schoolName={schoolName}
            webhookUrl={webhookUrl}
            onViewCertificate={(sub) => setSelectedCertificate(sub)}
            onDeleteSubmission={handleDeleteSubmission}
            onOpenSubmitTab={() => setActiveTab('submit')}
            onSyncAllToSheets={handleSyncAllToSheets}
          />
        )}

        {activeTab === 'guide' && (
          <GasGuideModal
            schoolName={schoolName}
            webhookUrl={webhookUrl}
            onSaveWebhookUrl={handleSaveSettings}
          />
        )}

        {activeTab === 'export' && (
          <SingleHtmlExporter schoolName={schoolName} webhookUrl={webhookUrl} />
        )}
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white px-5 py-3 rounded-2xl shadow-2xl border border-slate-700 flex items-center gap-3 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Modal Dialog for Certificate Receipt & Printing */}
      {selectedCertificate && (
        <CertificateModal
          submission={selectedCertificate}
          schoolName={schoolName}
          onClose={() => setSelectedCertificate(null)}
        />
      )}

      {/* Footer */}
      <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 text-xs py-6 text-center print:hidden">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <span>© 2026 {schoolName} 교직원 연수 관리 시스템</span>
            <span className="mx-2">•</span>
            <span>Gemini 3.6 Flash AI OCR 기술 적용</span>
          </div>
          <div className="text-slate-500">
            초등학교 교무실/행정실 업무 경감 및 자동화를 지원합니다.
          </div>
        </div>
      </footer>
    </div>
  );
}
