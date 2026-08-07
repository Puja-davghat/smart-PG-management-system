import { create } from 'zustand';

const usePropertyStore = create((set, get) => ({
  currentProperty: null,
  properties: [],
  isLoading: false,

  setCurrentProperty: (property) => set({ currentProperty: property }),

  setProperties: (properties) => set({ properties }),

  updateCurrentProperty: (updates) => {
    const current = get().currentProperty;
    if (current) {
      set({ currentProperty: { ...current, ...updates } });
    }
  },

  clearProperty: () => set({ currentProperty: null, properties: [] }),

  setLoading: (isLoading) => set({ isLoading }),
}));

export default usePropertyStore;
