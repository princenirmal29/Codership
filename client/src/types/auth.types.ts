export interface User {
  id: string;
  fullName: string;
  email: string;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  sessionError: string;
  isAuthenticated: boolean;
  fetchCurrentUser: () => Promise<void>;
  setAuthenticatedUser: (user: User | null) => void;
  logout: () => Promise<void>;
}