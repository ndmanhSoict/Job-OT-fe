export type UserRole = 'admin' | 'staff';

export interface User {
  id: string;
  username: string;
  email: string;
  full_name?: string;
  role: UserRole;
  is_active: boolean;
  last_login_at?: string;
  created_at?: string;
}

export interface CreateUserPayload {
  username: string;
  email: string;
  password: string;
  full_name: string;
  role: UserRole;
  is_active?: boolean;
}

export interface UpdateUserPayload {
  full_name?: string;
  email?: string;
  role?: UserRole;
  is_active?: boolean;
}

export interface LoginPayload {
  identifier: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: Pick<User, 'id' | 'username' | 'email' | 'full_name' | 'role'>;
}

export interface ChangePasswordPayload {
  current_password: string;
  new_password: string;
}

export interface ResetPasswordPayload {
  new_password: string;
}

export interface UserQueryParams {
  page?: number;
  limit?: number;
  q?: string;
  role?: UserRole;
  is_active?: boolean;
}
