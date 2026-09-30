import { apiFetchWithAuth } from '@/lib/api/client';
import {
  ListResultsRequest,
  ListResultsResponse,
  CompleteQuizResponse,
} from '@/lib/api/types';

export const resultsApi = {
  async listResults(params?: ListResultsRequest): Promise<ListResultsResponse> {
    const search = new URLSearchParams();
    if (params?.subjectId) search.set('subjectId', params.subjectId);
    if (params?.limit) search.set('limit', String(params.limit));
    if (params?.offset) search.set('offset', String(params.offset));

    const query = search.toString();
    return apiFetchWithAuth<ListResultsResponse>(`/results${query ? `?${query}` : ''}`);
  },

  async getResult(attemptId: string): Promise<CompleteQuizResponse> {
    return apiFetchWithAuth<CompleteQuizResponse>(`/results/${attemptId}`);
  },
};
