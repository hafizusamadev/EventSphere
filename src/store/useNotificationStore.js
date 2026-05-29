import { create } from 'zustand';
import { supabase } from '../services/supabaseClient';
import { getNotifications, markNotificationAsRead } from '../services/notificationService';

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  
  fetchNotifications: async (userId) => {
    if (!userId) return;
    set({ isLoading: true });
    const { data } = await getNotifications(userId);
    if (data) {
      set({ 
        notifications: data, 
        unreadCount: data.filter(n => !n.is_read).length,
        isLoading: false 
      });
    } else {
      set({ isLoading: false });
    }
  },

  markAsRead: async (notificationId) => {
    await markNotificationAsRead(notificationId);
    set((state) => {
      const newNotifications = state.notifications.map(n => 
        n.id === notificationId ? { ...n, is_read: true } : n
      );
      return {
        notifications: newNotifications,
        unreadCount: newNotifications.filter(n => !n.is_read).length
      };
    });
  },

  subscribeToNotifications: (userId) => {
    if (!userId) return null;
    const channel = supabase
      .channel('public:notifications')
      .on('postgres_changes', { 
        event: 'INSERT', 
        schema: 'public', 
        table: 'notifications' 
      }, (payload) => {
        const newNotif = payload.new;
        if (newNotif.user_id === userId || newNotif.user_id === null) {
          set((state) => {
            const updated = [newNotif, ...state.notifications];
            return {
              notifications: updated,
              unreadCount: updated.filter(n => !n.is_read).length
            };
          });
        }
      })
      .subscribe();
      
    return channel;
  }
}));
