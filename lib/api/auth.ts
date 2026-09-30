import { apiFetchNoAuth, apiFetchWithAuth } from '@/lib/api/client';
import {
  SignupRequest,
  SignupResponse,
  SigninRequest,
  SigninResponse,
  RefreshRequest,
  RefreshResponse,
  SignoutRequest,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
} from '@/lib/api/types';

export const authApi = {
  async signup(data: SignupRequest): Promise<SignupResponse> {
    return apiFetchNoAuth<SignupResponse>('/auth/signup', {
      method: 'POST',
      body: data,
    });
  },

  async signin(data: SigninRequest): Promise<SigninResponse> {
    return apiFetchNoAuth<SigninResponse>('/auth/signin', {
      method: 'POST',
      body: data,
    });
  },

  async refresh(data: RefreshRequest): Promise<RefreshResponse> {
    return apiFetchNoAuth<RefreshResponse>('/auth/refresh', {
      method: 'POST',
      body: data,
    });
  },

  async signout(data?: SignoutRequest): Promise<void> {
    await apiFetchWithAuth('/auth/signout', {
      method: 'POST',
      body: data ?? {},
    });
  },

  async forgotPassword(data: ForgotPasswordRequest): Promise<ForgotPasswordResponse> {
    return apiFetchNoAuth<ForgotPasswordResponse>('/auth/forgot-password', {
      method: 'POST',
      body: data,
    });
  },

  async resetPassword(data: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    return apiFetchNoAuth<ResetPasswordResponse>('/auth/reset-password', {
      method: 'POST',
      body: data,
    });
  },
};
