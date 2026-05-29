import { create } from 'zustand';
import { getEvents } from '../services/eventService';

export const useEventStore = create((set) => ({
  events: [],
  isLoading: false,
  error: null,
  fetchEvents: async () => {
    set({ isLoading: true });
    try {
      const { data, error } = await getEvents();
      if (error) throw error;
      set({ events: data || [], isLoading: false });
    } catch (error) {
      set({ error: error.message, isLoading: false });
    }
  },
}));
