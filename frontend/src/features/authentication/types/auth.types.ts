import type { AccountStatus, PublicRegistrableRole, User } from '@/types';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface LoginResponse {
  message: string;
  user: User;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  role: PublicRegistrableRole;
  dateOfBirth?: string;
  gender?: string;
  registrationNumber?: string;
  specialisation?: string;
  qualification?: string;
  organisation?: string;
  certificate?: File | null;
}

export interface RegisterResponse {
  message: string;
  status: AccountStatus;
}

export interface UpdateProfilePayload {
  fullName: string;
  phone: string;
  dateOfBirth?: string;
  gender?: string;
  specialisation?: string;
  qualification?: string;
  organisation?: string;
}

export interface ChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmNewPassword: string;
}

export interface MessageResponse {
  message: string;
}

export interface FieldValidationErrors {
  [field: string]: string | undefined;
}
