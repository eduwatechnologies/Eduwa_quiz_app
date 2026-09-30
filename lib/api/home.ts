import { apiFetchWithAuth } from '@/lib/api/client';
import { HomeResponse } from '@/lib/api/types';

export const homeApi = {
  async getHome(): Promise<HomeResponse> {
    return apiFetchWithAuth<HomeResponse>('/home');
  },
};
