import React from 'react';
import { Printer, CheckCircle2, X, Download, ShieldCheck } from 'lucide-react';
import { CertificateSubmission } from '../types';

interface CertificateModalProps {
  submission: CertificateSubmission | null;
  schoolName: string;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  submission,
  schoolName,
  onClose,
}) => {
  if (!submission) return null;

  const handlePrint = () => {
    window.print();
  };

  const currentDateStr = new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      {/* Modal Dialog Card */}
      <div className="bg-white rounded-2xl shadow-2xl max-w-3xl w-full my-8 border border-slate-200 overflow-hidden print:shadow-none print:border-none print:p-0 print:my-0">
        {/* Modal Header (Hidden during print) */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between print:hidden">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-lg">연수 이수 확인서 발급 완료</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Certificate Layout (A4 Style) */}
        <div className="p-8 sm:p-12 print:p-8 bg-white text-slate-900 font-serif">
          {/* Decorative Border Frame for Certificate */}
          <div className="border-4 border-double border-slate-800 p-6 sm:p-10 relative">
            {/* Watermark Logo Placeholder */}
            <div className="absolute inset-0 flex items-center justify-center opacity-5 pointer-events-none">
              <ShieldCheck className="w-80 h-80 text-slate-900" />
            </div>

            {/* Document Number */}
            <div className="flex justify-between items-center text-xs font-sans text-slate-500 mb-8 border-b pb-2">
              <span>확인서 등록번호: 제 2026-{submission.id.replace('sub-', '')} 호</span>
              <span>발급일자: {currentDateStr}</span>
            </div>

            {/* Title */}
            <div className="text-center my-6">
              <h1 className="text-2xl sm:text-3xl font-black tracking-widest text-slate-900 mb-1 font-serif">
                연 수 이 수 확 인 서
              </h1>
              <p className="text-xs font-sans text-slate-500 tracking-wider">
                CERTIFICATE OF TRAINING COMPLETION
              </p>
            </div>

            {/* Submitter Details Grid Table */}
            <div className="my-8 font-sans text-sm">
              <table className="w-full border-collapse border border-slate-300">
                <tbody>
                  <tr>
                    <th className="bg-slate-100 border border-slate-300 px-4 py-2.5 text-left font-bold text-slate-800 w-28">
                      소속 학년/부서
                    </th>
                    <td className="border border-slate-300 px-4 py-2.5 text-slate-900">
                      {submission.department}
                    </td>
                    <th className="bg-slate-100 border border-slate-300 px-4 py-2.5 text-left font-bold text-slate-800 w-24">
                      성 명
                    </th>
                    <td className="border border-slate-300 px-4 py-2.5 text-slate-900 font-bold">
                      {submission.userName} 교교/직원
                    </td>
                  </tr>

                  <tr>
                    <th className="bg-slate-100 border border-slate-300 px-4 py-2.5 text-left font-bold text-slate-800">
                      연 수 명
                    </th>
                    <td
                      colSpan={3}
                      className="border border-slate-300 px-4 py-2.5 text-slate-900 font-semibold"
                    >
                      {submission.courseName}
                    </td>
                  </tr>

                  <tr>
                    <th className="bg-slate-100 border border-slate-300 px-4 py-2.5 text-left font-bold text-slate-800">
                      연 수 유 형
                    </th>
                    <td className="border border-slate-300 px-4 py-2.5 text-slate-900">
                      <span className="inline-block bg-blue-50 text-blue-800 px-2 py-0.5 rounded text-xs font-semibold">
                        {submission.trainingType}
                      </span>
                    </td>
                    <th className="bg-slate-100 border border-slate-300 px-4 py-2.5 text-left font-bold text-slate-800">
                      이 수 시 간
                    </th>
                    <td className="border border-slate-300 px-4 py-2.5 text-slate-900 font-bold">
                      {submission.hours} 시간
                    </td>
                  </tr>

                  <tr>
                    <th className="bg-slate-100 border border-slate-300 px-4 py-2.5 text-left font-bold text-slate-800">
                      이 수 일 자
                    </th>
                    <td className="border border-slate-300 px-4 py-2.5 text-slate-900">
                      {submission.completionDate}
                    </td>
                    <th className="bg-slate-100 border border-slate-300 px-4 py-2.5 text-left font-bold text-slate-800">
                      연 수 기 관
                    </th>
                    <td className="border border-slate-300 px-4 py-2.5 text-slate-900">
                      {submission.institution || '기타 기관'}
                    </td>
                  </tr>

                  {submission.notes && (
                    <tr>
                      <th className="bg-slate-100 border border-slate-300 px-4 py-2.5 text-left font-bold text-slate-800">
                        비 고
                      </th>
                      <td colSpan={3} className="border border-slate-300 px-4 py-2.5 text-slate-700">
                        {submission.notes}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* Official Confirmation Statement */}
            <div className="text-center my-10 space-y-4 font-serif">
              <p className="text-sm sm:text-base text-slate-800 leading-relaxed px-4">
                위 사람은 2026학년도 교직원 연수 운영 지침에 따라 상기 연수 과정을
                성실히 이수하고 정상적으로 이수증 제출을 완료하였음을 확인합니다.
              </p>

              <div className="pt-6 font-sans font-bold text-slate-900 text-sm">
                {currentDateStr}
              </div>

              <div className="pt-6 flex items-center justify-center gap-3 font-serif">
                <span className="text-lg sm:text-xl font-bold tracking-widest text-slate-900">
                  {schoolName} 장
                </span>
                <span className="inline-block border border-red-500 text-red-600 text-xs px-2 py-1 rounded font-sans font-semibold">
                  [직인생략]
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls (Hidden during print) */}
        <div className="bg-slate-50 px-6 py-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 print:hidden">
          <div className="text-xs text-slate-500">
            * 인쇄창에서 대상을 'PDF로 저장'으로 변경하시면 파일로 저장하실 수 있습니다.
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-initial px-4 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 text-sm font-semibold rounded-xl transition"
            >
              닫기
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="flex-1 sm:flex-initial px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow transition flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              <span>확인서 인쇄 / PDF 저장</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
