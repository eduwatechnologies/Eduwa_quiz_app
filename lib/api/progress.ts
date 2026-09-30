import { apiFetchWithAuth } from '@/lib/api/client';
import {
  ProgressSummary,
  SubjectProgressEntry,
} from '@/lib/api/types';

export const progressApi = {
  async getProgressSummary(): Promise<ProgressSummary> {
    return apiFetchWithAuth<ProgressSummary>('/progress/summary');
  },

  async getSubjectProgress(): Promise<SubjectProgressEntry[]> {
    return apiFetchWithAuth<SubjectProgressEntry[]>('/progress/subjects');
  },
};
