import { apiFetchWithAuth } from '@/lib/api/client';
import {
  UserProfile,
  UpdateProfileRequest,
  ChangePasswordRequest,
  NotificationPreferences,
  UpdateNotificationPreferencesRequest,
  UserSettings,
  UpdateSettingsRequest,
  OnboardingCompleteResponse,
} from '@/lib/api/types';

export const usersApi = {
  async getMe(): Promise<UserProfile> {
    return apiFetchWithAuth<UserProfile>('/users/me');
  },

  async updateMe(data: UpdateProfileRequest): Promise<UserProfile> {
    return apiFetchWithAuth<UserProfile>('/users/me', {
      method: 'PUT',
      body: data,
    });
  },

  async changePassword(data: ChangePasswordRequest): Promise<void> {
    await apiFetchWithAuth('/users/me/password', {
      method: 'POST',
      body: data,
    });
  },

  async uploadAvatar(formData: FormData): Promise<{ avatarUrl: string }> {
    return apiFetchWithAuth<{ avatarUrl: string }>('/users/me/avatar', {
      method: 'POST',
      body: formData,
    });
  },

  async completeOnboarding(): Promise<OnboardingCompleteResponse> {
    return apiFetchWithAuth<OnboardingCompleteResponse>('/onboarding/complete', {
      method: 'POST',
    });
  },

  async getNotificationPreferences(): Promise<NotificationPreferences> {
    return apiFetchWithAuth<NotificationPreferences>('/users/me/notifications');
  },

  async updateNotificationPreferences(
    data: UpdateNotificationPreferencesRequest,
  ): Promise<NotificationPreferences> {
    return apiFetchWithAuth<NotificationPreferences>('/users/me/notifications', {
      method: 'PUT',
      body: data,
    });
  },

  async getSettings(): Promise<UserSettings> {
    return apiFetchWithAuth<UserSettings>('/users/me/settings');
  },

  async updateSettings(data: UpdateSettingsRequest): Promise<UserSettings> {
    return apiFetchWithAuth<UserSettings>('/users/me/settings', {
      method: 'PUT',
      body: data,
    });
  },
};
