export interface User {
  id: string;
  fullName: string;
  email: string;
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  fetchCurrentUser: () => Promise<void>;
  logout: () => Promise<void>;
}