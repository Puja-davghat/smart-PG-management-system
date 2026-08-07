import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      isAuthenticated: false,
      isLoading: false,

      setAuth: (user, accessToken) => {
        set({ user, accessToken, isAuthenticated: true });
      },

      setToken: (accessToken) => {
        set({ accessToken });
      },

      clearAuth: () => {
        set({ user: null, accessToken: null, isAuthenticated: false });
      },

      setLoading: (isLoading) => set({ isLoading }),

      updateUser: (updates) => {
        const current = get().user;
        if (current) {
          set({ user: { ...current, ...updates } });
        }
      },

      // Convenience role checkers
      isSuperAdmin: () => get().user?.role === 'superAdmin',
      isPGOwner: () => get().user?.role === 'pgOwner',
      isWarden: () => get().user?.role === 'warden',
      isStudent: () => get().user?.role === 'student',
      isStaff: () => get().user?.role === 'staff',
      isAdmin: () => ['superAdmin', 'pgOwner', 'warden'].includes(get().user?.role),

      getPGId: () => get().user?.pgId,
      getRole: () => get().user?.role,
    }),
    {
      name: 'pg-auth-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);

export default useAuthStore;
