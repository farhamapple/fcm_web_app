export interface AuthUser {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
}

export interface LoginForm {
  email: string
  password: string
}

export interface RegisterForm {
  displayName: string
  email: string
  password: string
  confirmPassword: string
}

export interface AuthState {
  user: AuthUser | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}
