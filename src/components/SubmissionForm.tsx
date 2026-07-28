import React, { useState, useRef } from 'react';
import {
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Send,
  FileCheck,
  Building2,
  Calendar,
  Clock,
  User,
  BookOpen,
  Tag,
  Info,
  Loader2,
} from 'lucide-react';
import {
  CertificateSubmission,
  Department,
  TrainingCategory,
} from '../types';

interface SubmissionFormProps {
  schoolName: string;
  webhookUrl: string;
  onSubmitSuccess: (submission: CertificateSubmission) => void;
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

export const SubmissionForm: React.FC<SubmissionFormProps> = ({
  schoolName,
  webhookUrl,
  onSubmitSuccess,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Image state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // OCR state
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiSuccessBadge, setAiSuccessBadge] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Form state
  const [department, setDepartment] = useState<Department>('1학년');
  const [userName, setUserName] = useState('');
  const [courseName, setCourseName] = useState('');
  const [hours, setHours] = useState<number | string>('');
  const [trainingType, setTrainingType] =
    useState<TrainingCategory>('법정의무연수');
  const [completionDate, setCompletionDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [institution, setInstitution] = useState('');
  const [notes, setNotes] = useState('');

  // Submit process state
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle File Drag & Drop or Input
  const handleFileChange = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setErrorMessage('이미지 파일(PNG, JPG, JPEG, WEBP 등)만 업로드 가능합니다.');
      return;
    }

    setErrorMessage(null);
    setSelectedFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setImagePreview(base64);
      // Trigger AI OCR automatically on upload for smooth UX
      runOcrAnalysis(base64, file.type);
    };
    reader.readAsDataURL(file);
  };

  // Run AI OCR API call
  const runOcrAnalysis = async (base64Image: string, mimeType: string) => {
    setIsAnalyzing(true);
    setAiSuccessBadge(false);
    setErrorMessage(null);

    try {
      const response = await fetch('/api/ocr', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageBase64: base64Image,
          mimeType: mimeType,
        }),
      });

      const resData = await response.json();

      if (!resData.success) {
        throw new Error(resData.error || 'AI OCR 분석 실패');
      }

      const data = resData.data;
      if (data) {
        if (data.courseName) setCourseName(data.courseName);
        if (data.userName) setUserName(data.userName);
        if (data.completionDate) setCompletionDate(data.completionDate);
        if (data.institution) setInstitution(data.institution);

        if (data.hours) {
          const numMatch = String(data.hours).match(/\d+/);
          if (numMatch) setHours(parseInt(numMatch[0], 10));
          else setHours(data.hours);
        }

        if (data.trainingType && CATEGORY_OPTIONS.includes(data.trainingType)) {
          setTrainingType(data.trainingType);
        }

        setAiSuccessBadge(true);
      }
    } catch (err: any) {
      console.error('OCR Error:', err);
      setErrorMessage(
        'AI 분석 중 일부 항목을 읽지 못했습니다. 직접 입력/보완하실 수 있습니다.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Preset sample certificate for quick testing
  const loadSampleCertificate = () => {
    // Generate a simple canvas sample image
    const canvas = document.createElement('canvas');
    canvas.width = 800;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');

    if (ctx) {
      // White background with border
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, 800, 600);

      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 10;
      ctx.strokeRect(20, 20, 760, 560);

      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 2;
      ctx.strokeRect(30, 30, 740, 540);

      // Title
      ctx.fillStyle = '#1e3a8a';
      ctx.font = 'bold 36px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('연 수 이 수 증', 400, 100);

      ctx.fillStyle = '#334155';
      ctx.font = '22px sans-serif';
      ctx.textAlign = 'left';

      ctx.fillText('성        명 : 이명훈 교사', 120, 180);
      ctx.fillText('소        속 : 서울초등학교', 120, 230);
      ctx.fillText('연   수   명 : 2026학년도 학교안전 및 심폐소생술(CPR) 실습연수', 120, 280);
      ctx.fillText('이 수 시 간 : 4시간', 120, 330);
      ctx.fillText('연 수 유 형 : 안전연수', 120, 380);
      ctx.fillText('이 수 일 자 : 2026년 07월 20일', 120, 430);
      ctx.fillText('발 급 기 관 : 대한적십자사 서울지사', 120, 480);

      ctx.textAlign = 'center';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText('위 사람은 상기 연수 과정을 성실히 이수하였음을 증명합니다.', 400, 530);

      const dataUrl = canvas.toDataURL('image/png');
      setImagePreview(dataUrl);

      // Trigger OCR
      runOcrAnalysis(dataUrl, 'image/png');
    }
  };

  // Form Submit
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userName.trim()) {
      alert('선생님 성명을 입력해 주세요.');
      return;
    }
    if (!courseName.trim()) {
      alert('연수명을 입력해 주세요.');
      return;
    }

    setIsSubmitting(true);

    const now = new Date();
    const formattedTimestamp = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(
      now.getHours()
    ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newSubmission: CertificateSubmission = {
      id: 'sub-' + Date.now(),
      timestamp: formattedTimestamp,
      department,
      userName: userName.trim(),
      courseName: courseName.trim(),
      hours: hours !== '' ? hours : 0,
      trainingType,
      completionDate,
      institution: institution.trim() || '미지정',
      notes: notes.trim(),
      fileUrl: imagePreview || undefined,
      status: '제출완료',
    };

    // If Webhook URL exists, send to Google Sheets proxy
    if (webhookUrl && webhookUrl.startsWith('https://script.google.com/')) {
      try {
        await fetch('/api/sheets-proxy', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            webhookUrl,
            payload: newSubmission,
          }),
        });
      } catch (err) {
        console.error('Sheet proxy sending failed:', err);
      }
    }

    setIsSubmitting(false);
    onSubmitSuccess(newSubmission);
  };

  const handleReset = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setCourseName('');
    setHours('');
    setInstitution('');
    setNotes('');
    setAiSuccessBadge(false);
    setErrorMessage(null);
  };

  return (
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6">
      {/* Title & Description Header */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <FileCheck className="w-6 h-6 text-blue-600" />
              <span>연수 이수증 이미지 제출</span>
            </h2>
            <p className="text-slate-600 text-sm mt-1">
              이수증 사진이나 캡처본을 업로드하면 Gemini AI가 주요 내용을 자동으로
              인식하여 입력해 드립니다.
            </p>
          </div>

          <button
            type="button"
            onClick={loadSampleCertificate}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg border border-blue-200 transition"
          >
            <Sparkles className="w-4 h-4 text-blue-600" />
            <span>샘플 이수증 이미지 테스트</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Side: Image Upload & OCR Preview */}
          <div className="lg:col-span-5 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5">
              <div className="flex items-center justify-between mb-3">
                <label className="block text-sm font-bold text-slate-800">
                  이수증 첨부파일 <span className="text-red-500">*</span>
                </label>
                {aiSuccessBadge && (
                  <span className="inline-flex items-center gap-1 text-xs font-semibold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    AI 자동인식 완료
                  </span>
                )}
              </div>

              {/* Upload Drop Area */}
              <div
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                    handleFileChange(e.dataTransfer.files[0]);
                  }
                }}
                className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[220px] ${
                  imagePreview
                    ? 'border-blue-300 bg-slate-50 hover:bg-slate-100'
                    : 'border-slate-300 hover:border-blue-500 bg-slate-50/50 hover:bg-blue-50/30'
                }`}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      handleFileChange(e.target.files[0]);
                    }
                  }}
                  accept="image/*"
                  className="hidden"
                />

                {imagePreview ? (
                  <div className="w-full relative group">
                    <img
                      src={imagePreview}
                      alt="이수증 미리보기"
                      className="max-h-56 mx-auto rounded-lg shadow-sm border border-slate-200 object-contain"
                    />
                    <div className="mt-3 text-xs text-slate-500 font-medium">
                      클릭하여 다른 파일 선택하기
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="w-12 h-12 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mx-auto">
                      <Upload className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800">
                        이수증 이미지를 드래그하거나 클릭하여 업로드
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        PNG, JPG, WEBP 이미지 지원 (최대 15MB)
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* AI OCR Progress Banner */}
              {isAnalyzing && (
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-xl flex items-center gap-3">
                  <Loader2 className="w-5 h-5 text-blue-600 animate-spin flex-shrink-0" />
                  <div className="text-xs text-blue-900">
                    <p className="font-bold">Gemini AI가 이수증 분석 중...</p>
                    <p className="text-blue-700 mt-0.5">
                      [연수명, 이수시간, 이수일자, 성명] 데이터를 읽어오고 있습니다.
                    </p>
                  </div>
                </div>
              )}

              {/* Error Alert */}
              {errorMessage && (
                <div className="mt-4 p-3 bg-amber-50 border border-amber-200 text-amber-800 rounded-xl text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="mt-4 p-3 bg-slate-100/70 rounded-xl text-xs text-slate-600 space-y-1">
                <div className="flex items-center gap-1 font-semibold text-slate-700">
                  <Info className="w-3.5 h-3.5 text-blue-600" />
                  <span>이수증 촬영/캡처 팁</span>
                </div>
                <p>
                  글씨가 또렷하게 보이도록 조명이 밝은 곳에서 촬영하시거나 모바일/PC
                  화면을 캡처한 이미지를 첨부하시면 AI 추출 정확도가 올라갑니다.
                </p>
              </div>
            </div>
          </div>

          {/* Right Side: Detailed Input Form */}
          <div className="lg:col-span-7 bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
            <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-600" />
                <span>연수 이수 정보 작성</span>
              </h3>
              <span className="text-xs text-slate-400">
                AI 추출 후 필요한 내용을 수정하실 수 있습니다.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Department/Grade Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  소속 학년 / 부서 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value as Department)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 text-slate-900 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    required
                  >
                    {DEPARTMENT_OPTIONS.map((dep) => (
                      <option key={dep} value={dep}>
                        {dep}
                      </option>
                    ))}
                  </select>
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>

              {/* Submitter Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  선생님 성명 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    placeholder="예: 홍길동"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 text-slate-900 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    required
                  />
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Course Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                연수명 (과정명) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                placeholder="예: 2026학년도 교원 아동학대 예방 및 신고의무자 연수"
                className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 text-slate-900 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                required
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Training Category */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  연수 유형 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <select
                    value={trainingType}
                    onChange={(e) =>
                      setTrainingType(e.target.value as TrainingCategory)
                    }
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 text-slate-900 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    required
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>

              {/* Training Hours */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  이수 시간 (시간) <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={hours}
                    onChange={(e) => setHours(e.target.value)}
                    placeholder="예: 15"
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 text-slate-900 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    required
                  />
                  <Clock className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Completion Date */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  이수 일자 <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={completionDate}
                    onChange={(e) => setCompletionDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-300 text-slate-900 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                    required
                  />
                  <Calendar className="w-4 h-4 text-slate-400 absolute left-3 top-3 pointer-events-none" />
                </div>
              </div>

              {/* Institution */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  발급 / 연수 기관
                </label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  placeholder="예: 서울특별시교육청연수원"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-300 text-slate-900 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                비고 / 메모 (선택사항)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="담당 교사 전달 참고사항 등"
                rows={2}
                className="w-full px-3.5 py-2 bg-slate-50 border border-slate-300 text-slate-900 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition"
              />
            </div>

            {/* Submit Action Buttons */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-3">
              <button
                type="button"
                onClick={handleReset}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-100 text-sm font-semibold transition flex items-center justify-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>초기화</span>
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-500/20 transition flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>전송 중...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>제출 및 이수 확인서 발급</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
