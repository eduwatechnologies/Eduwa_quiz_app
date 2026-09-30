import { apiFetchWithAuth } from '@/lib/api/client';
import {
  StartQuizRequest,
  StartQuizResponse,
  StartAiQuizRequest,
  StartAiQuizResponse,
  CompleteQuizRequest,
  CompleteQuizResponse,
} from '@/lib/api/types';

export const quizzesApi = {
  async startQuiz(data: StartQuizRequest): Promise<StartQuizResponse> {
    return apiFetchWithAuth<StartQuizResponse>('/quizzes/start', {
      method: 'POST',
      body: data,
    });
  },

  async generateAiQuiz(data: StartAiQuizRequest): Promise<StartAiQuizResponse> {
    return apiFetchWithAuth<StartAiQuizResponse>('/ai/quizzes/generate', {
      method: 'POST',
      body: data,
    });
  },

  async completeQuiz(sessionId: string, data: CompleteQuizRequest): Promise<CompleteQuizResponse> {
    return apiFetchWithAuth<CompleteQuizResponse>(`/quizzes/${sessionId}/complete`, {
      method: 'POST',
      body: data,
    });
  },
};
