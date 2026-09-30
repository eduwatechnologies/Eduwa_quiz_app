import { apiFetchWithAuth } from '@/lib/api/client';
import { Subject, SubjectDetail } from '@/lib/api/types';

export const subjectsApi = {
  async listSubjects(): Promise<Subject[]> {
    return apiFetchWithAuth<Subject[]>('/subjects');
  },

  async getSubject(subjectId: string): Promise<SubjectDetail> {
    return apiFetchWithAuth<SubjectDetail>(`/subjects/${subjectId}`);
  },
};
