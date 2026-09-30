import { apiFetchWithAuth } from '@/lib/api/client';
import {
  Question,
  ListQuestionsRequest,
  ListQuestionsResponse,
} from '@/lib/api/types';

export const questionsApi = {
  async listQuestions(params: ListQuestionsRequest): Promise<ListQuestionsResponse> {
    const { subjectId, topic, year, limit, offset } = params;
    const search = new URLSearchParams();
    search.set('subjectId', subjectId);
    if (topic) search.set('topic', topic);
    if (year) search.set('year', String(year));
    if (limit) search.set('limit', String(limit));
    if (offset) search.set('offset', String(offset));

    return apiFetchWithAuth<ListQuestionsResponse>(`/questions?${search.toString()}`);
  },

  async getQuestion(id: string): Promise<Question> {
    return apiFetchWithAuth<Question>(`/questions/${id}`);
  },
};
