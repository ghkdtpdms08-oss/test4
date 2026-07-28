export type Department =
  | '1학년'
  | '2학년'
  | '3학년'
  | '4학년'
  | '5학년'
  | '6학년'
  | '특수학급'
  | '교과/전담'
  | '보건/영양/상담/유치원'
  | '행정실'
  | '기타';

export type TrainingCategory =
  | '법정의무연수'
  | '직무연수'
  | '자율연수'
  | '안전연수'
  | '기타';

export interface CertificateSubmission {
  id: string;
  timestamp: string;
  department: Department;
  userName: string;
  courseName: string;
  hours: number | string;
  trainingType: TrainingCategory;
  completionDate: string;
  institution?: string;
  notes?: string;
  fileUrl?: string; // Base64 or preview thumbnail
  status: '제출완료' | '확인대기' | '보완필요';
}

export interface OcrExtractResponse {
  success: boolean;
  data?: {
    courseName?: string;
    hours?: string | number;
    completionDate?: string;
    userName?: string;
    trainingType?: TrainingCategory;
    institution?: string;
  };
  error?: string;
}

export interface WebhookConfig {
  webhookUrl: string;
  schoolName: string;
}
