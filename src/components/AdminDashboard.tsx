import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Download,
  Trash2,
  Eye,
  Clock,
  Award,
  Users,
  CheckCircle,
  Plus,
  RefreshCw,
  Building2,
  FileSpreadsheet,
} from 'lucide-react';
import {
  CertificateSubmission,
  Department,
  TrainingCategory,
} from '../types';

interface AdminDashboardProps {
  submissions: CertificateSubmission[];
  schoolName: string;
  webhookUrl: string;
  onViewCertificate: (sub: CertificateSubmission) => void;
  onDeleteSubmission: (id: string) => void;
  onOpenSubmitTab: () => void;
  onSyncAllToSheets: () => void;
}

const DEPARTMENT_OPTIONS: Department[] = [
  '1학년',
  '2학년',
  '3학년',
  '4학년',
  '5학년',
  '6학년',
  '특수학급',
  '교과/전담',
  '보건/영양/상담/유치원',
  '행정실',
  '기타',
];

const CATEGORY_OPTIONS: TrainingCategory[] = [
  '법정의무연수',
  '직무연수',
  '자율연수',
  '안전연수',
  '기타',
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  submissions,
  schoolName,
  webhookUrl,
  onViewCertificate,
  onDeleteSubmission,
  onOpenSubmitTab,
  onSyncAllToSheets,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDept, setSelectedDept] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isSyncing, setIsSyncing] = useState(false);

  // Filtered Submissions
  const filteredSubmissions = useMemo(() => {
    return submissions.filter((item) => {
      const matchSearch =
        item.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.courseName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (item.institution &&
          item.institution.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchDept = selectedDept === 'all' || item.department === selectedDept;
      const matchCat =
        selectedCategory === 'all' || item.trainingType === selectedCategory;

      return matchSearch && matchDept && matchCat;
    });
  }, [submissions, searchTerm, selectedDept, selectedCategory]);

  // Statistics
  const totalSubmissions = submissions.length;
  const totalHours = useMemo(() => {
    return submissions.reduce((sum, item) => {
      const h = typeof item.hours === 'number' ? item.hours : parseFloat(item.hours) || 0;
      return sum + h;
    }, 0);
  }, [submissions]);

  const mandatoryCount = useMemo(() => {
    return submissions.filter((item) => item.trainingType === '법정의무연수').length;
  }, [submissions]);

  const uniqueTeachersCount = useMemo(() => {
    const names = new Set(submissions.map((item) => item.userName));
    return names.size;
  }, [submissions]);

  // Export CSV / Excel with UTF-8 BOM
  const handleExportCsv = () => {
    if (submissions.length === 0) {
      alert('내보낼 데이터가 없습니다.');
      return;
    }

    const headers = [
      '제출시각',
      '소속부서',
      '성명',
      '연수명',
      '이수시간',
      '연수유형',
      '이수일자',
      '발급기관',
      '비고',
    ];

    const rows = submissions.map((item) => [
      `"${item.timestamp}"`,
      `"${item.department}"`,
      `"${item.userName}"`,
      `"${item.courseName.replace(/"/g, '""')}"`,
      `"${item.hours}"`,
      `"${item.trainingType}"`,
      `"${item.completionDate}"`,
      `"${item.institution || ''}"`,
      `"${(item.notes || '').replace(/"/g, '""')}"`,
    ]);

    const csvContent =
      '\uFEFF' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute(
      'download',
      `${schoolName}_연수이수현황_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleSyncClick = async () => {
    setIsSyncing(true);
    await onSyncAllToSheets();
    setIsSyncing(false);
  };

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 space-y-8">
      {/* Top Banner & Quick Actions */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800">
              {schoolName} 연수 관리자
            </span>
            <span className="text-xs text-slate-500">실시간 데이터 자동 취합</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mt-1">
            교직원 연수 이수 현황 대시보드
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            부서별, 연수유형별 취합 데이터 파악 및 구글 시트 연동, 엑셀 출력
          </p>
        </div>

        <div className="flex items-center gap-2 self-start md:self-auto flex-wrap">
          <button
            onClick={onOpenSubmitTab}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-bold shadow transition flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>이수증 등록</span>
          </button>

          <button
            onClick={handleExportCsv}
            className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-sm font-bold shadow transition flex items-center gap-1.5"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>엑셀/CSV 내보내기</span>
          </button>

          {webhookUrl && (
            <button
              onClick={handleSyncClick}
              disabled={isSyncing}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-sm font-semibold transition flex items-center gap-1.5 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
              <span>시트 동기화</span>
            </button>
          )}
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">총 제출 이수증</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">
              {totalSubmissions} <span className="text-sm font-normal text-slate-500">건</span>
            </h3>
          </div>
          <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
            <Award className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">총 이수 시간 합계</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">
              {totalHours} <span className="text-sm font-normal text-slate-500">시간</span>
            </h3>
          </div>
          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">제출 교직원 수</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">
              {uniqueTeachersCount} <span className="text-sm font-normal text-slate-500">명</span>
            </h3>
          </div>
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-slate-500">법정의무연수 제출</p>
            <h3 className="text-2xl font-black text-slate-900 mt-1">
              {mandatoryCount} <span className="text-sm font-normal text-slate-500">건</span>
            </h3>
          </div>
          <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter and Search Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
          {/* Search Bar */}
          <div className="relative w-full md:w-80">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="성명, 연수명, 기관 검색..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 outline-none"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          {/* Department & Category Dropdown Filters */}
          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-700">
              <Building2 className="w-3.5 h-3.5 text-slate-400" />
              <span>부서:</span>
              <select
                value={selectedDept}
                onChange={(e) => setSelectedDept(e.target.value)}
                className="bg-transparent font-semibold outline-none cursor-pointer"
              >
                <option value="all">전체 부서</option>
                {DEPARTMENT_OPTIONS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-xs text-slate-700">
              <Filter className="w-3.5 h-3.5 text-slate-400" />
              <span>연수유형:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="bg-transparent font-semibold outline-none cursor-pointer"
              >
                <option value="all">전체 유형</option>
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            {(searchTerm || selectedDept !== 'all' || selectedCategory !== 'all') && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedDept('all');
                  setSelectedCategory('all');
                }}
                className="text-xs text-blue-600 hover:underline font-semibold"
              >
                필터 초기화
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Submissions Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-600 uppercase tracking-wider">
              <tr>
                <th className="px-5 py-3.5">소속 부서</th>
                <th className="px-5 py-3.5">성명</th>
                <th className="px-5 py-3.5">연수 과정명</th>
                <th className="px-5 py-3.5">유형</th>
                <th className="px-5 py-3.5">시간</th>
                <th className="px-5 py-3.5">이수일자</th>
                <th className="px-5 py-3.5">제출시각</th>
                <th className="px-5 py-3.5 text-right">확인서 / 삭제</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center text-slate-400">
                    제출된 연수 이수 내역이 없습니다.
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50/80 transition">
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      <span className="inline-block bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full text-xs">
                        {sub.department}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-bold text-slate-900">
                      {sub.userName}
                    </td>
                    <td className="px-5 py-4 text-slate-800 max-w-xs truncate">
                      <div className="font-semibold">{sub.courseName}</div>
                      <div className="text-xs text-slate-400">
                        {sub.institution || '기타기관'}
                      </div>
                    </td>
                    <td className="px-5 py-4">
                      <span
                        className={`inline-block px-2 py-0.5 rounded text-xs font-semibold ${
                          sub.trainingType === '법정의무연수'
                            ? 'bg-amber-100 text-amber-800'
                            : sub.trainingType === '안전연수'
                            ? 'bg-rose-100 text-rose-800'
                            : sub.trainingType === '직무연수'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {sub.trainingType}
                      </span>
                    </td>
                    <td className="px-5 py-4 font-bold text-blue-700">
                      {sub.hours}시간
                    </td>
                    <td className="px-5 py-4 text-slate-600 text-xs">
                      {sub.completionDate}
                    </td>
                    <td className="px-5 py-4 text-slate-400 text-xs">
                      {sub.timestamp}
                    </td>
                    <td className="px-5 py-4 text-right space-x-2">
                      <button
                        onClick={() => onViewCertificate(sub)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition inline-flex items-center gap-1 text-xs font-semibold"
                        title="확인서 인쇄/보기"
                      >
                        <Eye className="w-4 h-4" />
                        <span>확인서</span>
                      </button>

                      <button
                        onClick={() => {
                          if (confirm(`${sub.userName} 선생님의 제출 내역을 삭제하시겠습니까?`)) {
                            onDeleteSubmission(sub.id);
                          }
                        }}
                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition inline-flex items-center"
                        title="삭제"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
