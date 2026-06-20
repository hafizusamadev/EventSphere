import { create } from 'zustand';
import { supabase } from '../services/supabaseClient';
import { getNotifications, markNotificationAsRead } from '../services/notificationService';

export const useNotificationStore = create((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isLoading: false,
  error: null,
  
  fetchNotifications: async (userId) => {
    if (!userId) return;
    set({ isLoading: true, error: null });
    
    try {
      const { data, error } = await getNotifications(userId);
      
      if (error) throw error;
      
      if (data) {
        set({ 
          notifications: data, 
          unreadCount: data.filter(n => !n.is_read).length,
          isLoading: false,
          error: null
        });
      } else {
        set({ isLoading: false });
      }
    } catch (err) {
      console.error('Failed to fetch notifications:', err);
      set({ isLoading: false, error: err.message || 'Failed to load notifications' });
    }
  },

  markAsRead: async (notificationId) => {
    try {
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
    } catch (err) {
      console.error('Failed to mark notification as read:', err);
    }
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
        if (!newNotif) return;
        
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
