import { create } from 'zustand';

export const useAuthStore = create((set) => ({
  user: null,
  session: null,
  role: 'user', // 'user' or 'admin'
  isLoading: true,
  setUser: (user) => set({ user }),
  setSession: (session) => set({ session }),
  setRole: (role) => set({ role }),
  setIsLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, session: null, role: 'user' }),
}));
