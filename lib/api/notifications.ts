import { apiFetchWithAuth } from '@/lib/api/client';
import {
  NotificationPreferences,
  UpdateNotificationPreferencesRequest,
  ListNotificationsResponse,
} from '@/lib/api/types';

export const notificationsApi = {
  async getPreferences(): Promise<NotificationPreferences> {
    return apiFetchWithAuth<NotificationPreferences>('/users/me/notifications');
  },

  async updatePreferences(
    data: UpdateNotificationPreferencesRequest,
  ): Promise<NotificationPreferences> {
    return apiFetchWithAuth<NotificationPreferences>('/users/me/notifications', {
      method: 'PUT',
      body: data,
    });
  },

  async listNotifications(): Promise<ListNotificationsResponse> {
    return apiFetchWithAuth<ListNotificationsResponse>('/notifications');
  },

  async markAllRead(): Promise<void> {
    await apiFetchWithAuth('/notifications/mark-all-read', {
      method: 'POST',
    });
  },
};
