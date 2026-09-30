import { apiFetchWithAuth } from '@/lib/api/client';
import { AdBannerResponse } from '@/lib/api/types';

export const adsApi = {
  async getBanner(placement = 'home'): Promise<AdBannerResponse> {
    return apiFetchWithAuth<AdBannerResponse>(`/ads/banner?placement=${encodeURIComponent(placement)}`);
  },
};
