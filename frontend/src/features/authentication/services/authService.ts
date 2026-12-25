import { apiClient } from '@/services/api';
import type { User } from '@/types';
import type {
  ChangePasswordPayload,
  LoginPayload,
  LoginResponse,
  MessageResponse,
  RegisterPayload,
  RegisterResponse,
  UpdateProfilePayload,
} from '../types/auth.types';

/**
 * Phase 1A Authentication & Account Service.
 * Communicates with the Spring Boot backend via the shared Axios apiClient
 * using HttpOnly JWT cookies and Spring Security XSRF-TOKEN CSRF protection.
 */
export const authService = {
  async register(payload: RegisterPayload): Promise<RegisterResponse> {
    const formData = new FormData();
    formData.append('fullName', payload.fullName.trim());
    formData.append('email', payload.email.trim());
    formData.append('phone', payload.phone.trim());
    formData.append('password', payload.password);
    formData.append('confirmPassword', payload.confirmPassword);
    formData.append('role', payload.role);

    if (payload.dateOfBirth) {
      formData.append('dateOfBirth', payload.dateOfBirth);
    }
    if (payload.gender && payload.gender.trim()) {
      formData.append('gender', payload.gender.trim());
    }
    if (payload.registrationNumber && payload.registrationNumber.trim()) {
      formData.append('registrationNumber', payload.registrationNumber.trim());
    }
    if (payload.specialisation && payload.specialisation.trim()) {
      formData.append('specialisation', payload.specialisation.trim());
    }
    if (payload.qualification && payload.qualification.trim()) {
      formData.append('qualification', payload.qualification.trim());
    }
    if (payload.organisation && payload.organisation.trim()) {
      formData.append('organisation', payload.organisation.trim());
    }
    if (payload.certificate) {
      formData.append('certificate', payload.certificate);
    }

    const { data } = await apiClient.post<RegisterResponse>('/auth/register', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return data;
  },

  async login(payload: LoginPayload): Promise<LoginResponse> {
    const { data } = await apiClient.post<LoginResponse>('/auth/login', {
      email: payload.email.trim(),
      password: payload.password,
    });
    return data;
  },

  async logout(): Promise<MessageResponse> {
    const { data } = await apiClient.post<MessageResponse>('/auth/logout');
    return data;
  },

  async getCurrentUser(): Promise<User> {
    const { data } = await apiClient.get<User>('/auth/me');
    return data;
  },

  async getOwnProfile(): Promise<User> {
    const { data } = await apiClient.get<User>('/users/me');
    return data;
  },

  async updateOwnProfile(payload: UpdateProfilePayload): Promise<User> {
    const { data } = await apiClient.put<User>('/users/me', payload);
    return data;
  },

  async changePassword(payload: ChangePasswordPayload): Promise<MessageResponse> {
    const { data } = await apiClient.put<MessageResponse>('/users/me/password', payload);
    return data;
  },
};
