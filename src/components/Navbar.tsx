import React from 'react';
import {
  FileText,
  LayoutDashboard,
  HelpCircle,
  Code,
  Settings,
  School,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

interface NavbarProps {
  activeTab: 'submit' | 'dashboard' | 'guide' | 'export';
  setActiveTab: (tab: 'submit' | 'dashboard' | 'guide' | 'export') => void;
  schoolName: string;
  webhookUrl: string;
  onOpenSettings: () => void;
  submissionCount: number;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  schoolName,
  webhookUrl,
  onOpenSettings,
  submissionCount,
}) => {
  const isWebhookConnected = Boolean(
    webhookUrl && webhookUrl.startsWith('https://script.google.com/')
  );

  return (
    <header className="bg-slate-900 text-white shadow-md border-b border-slate-800 print:hidden">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between py-4 border-b border-slate-800 gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/30">
              <School className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-500/10 text-blue-300 border border-blue-500/20">
                  {schoolName}
                </span>
                <span className="text-xs text-slate-400">
                  교직원 연수 관리 시스템
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 mt-0.5">
                연수 이수증 자동 제출 및 취합 서비스
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end md:self-auto">
            {/* Google Sheets Status Badge */}
            <button
              onClick={onOpenSettings}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                isWebhookConnected
                  ? 'bg-emerald-950/40 text-emerald-300 border-emerald-500/40 hover:bg-emerald-900/50'
                  : 'bg-amber-950/40 text-amber-300 border-amber-500/40 hover:bg-amber-900/50'
              }`}
              title="클릭하여 구글 시트 연동 설정을 변경하세요"
            >
              {isWebhookConnected ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>구글 시트 연동됨</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                  <span>구글 시트 미연동 (로컬 저장중)</span>
                </>
              )}
            </button>

            {/* Settings button */}
            <button
              onClick={onOpenSettings}
              className="p-2 text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-lg border border-slate-700 transition"
              title="학교명 및 Webhook URL 설정"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2.5 scrollbar-none">
          <button
            onClick={() => setActiveTab('submit')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'submit'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>이수증 제출하기 (AI OCR)</span>
          </button>

          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>연수 이수 현황 대시보드</span>
            <span className="ml-1 px-1.5 py-0.5 text-xs bg-slate-700 text-slate-200 rounded-full">
              {submissionCount}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('guide')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'guide'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>구글 시트 연동 가이드</span>
          </button>

          <button
            onClick={() => setActiveTab('export')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${
              activeTab === 'export'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <Code className="w-4 h-4" />
            <span>단일 HTML 배포 (GitHub Pages)</span>
          </button>
        </nav>
      </div>
    </header>
  );
};
