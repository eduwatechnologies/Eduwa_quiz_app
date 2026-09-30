import { apiFetchWithAuth } from '@/lib/api/client';
import {
  CoachSuggestion,
  StartCoachSessionRequest,
  StartCoachSessionResponse,
  CoachMessageResponse,
} from '@/lib/api/types';

export const aiApi = {
  async getCoachSuggestions(): Promise<CoachSuggestion[]> {
    return apiFetchWithAuth<CoachSuggestion[]>('/ai/coach/suggestions');
  },

  async startCoachSession(data?: StartCoachSessionRequest): Promise<StartCoachSessionResponse> {
    return apiFetchWithAuth<StartCoachSessionResponse>('/ai/coach/session', {
      method: 'POST',
      body: data ?? {},
    });
  },

  async sendCoachMessageText(
    sessionId: string,
    text: string,
  ): Promise<CoachMessageResponse> {
    return apiFetchWithAuth<CoachMessageResponse>(`/ai/coach/${sessionId}/message`, {
      method: 'POST',
      body: { text },
    });
  },

  async sendCoachMessageAudio(
    sessionId: string,
    formData: FormData,
  ): Promise<CoachMessageResponse> {
    return apiFetchWithAuth<CoachMessageResponse>(`/ai/coach/${sessionId}/message`, {
      method: 'POST',
      body: formData,
    });
  },
};
