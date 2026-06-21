import React, { useEffect } from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { BellIcon, UserCircle } from 'lucide-react-native';
import { supabase } from '../services/supabaseClient';
import { useNavigation } from '@react-navigation/native';
import { useAuthStore } from '../store/useAuthStore';
import { useNotificationStore } from '../store/useNotificationStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const Header = ({ title = "EventSphere", onProfilePress }) => {
  const user = useAuthStore((state) => state.user);
  const navigation = useNavigation();
  const { unreadCount, fetchNotifications, subscribeToNotifications } = useNotificationStore();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (user?.id) {
      fetchNotifications(user.id);
      const channel = subscribeToNotifications(user.id);
      return () => {
        if (channel) supabase.removeChannel(channel);
      };
    }
  }, [user?.id]);

  return (
    <View 
      style={{ paddingTop: Math.max(insets.top, 16) }}
      className="flex-row justify-between items-center pb-4 px-6 bg-gray-900 border-b border-gray-800"
    >
      <View>
        <Text className="text-blue-500 font-extrabold text-2xl tracking-tighter">{title}</Text>
        <Text className="text-gray-400 text-xs mt-1">Hello, {user?.user_metadata?.name || 'User'} 👋</Text>
      </View>
      
      <View className="flex-row items-center space-x-4">
        <TouchableOpacity 
          onPress={() => navigation.navigate('Notifications')}
          className="relative p-2 bg-gray-800 rounded-full"
        >
          <BellIcon size={20} color="#E5E7EB" />
          {unreadCount > 0 && (
            <View className="absolute top-0 right-0 bg-red-500 rounded-full w-5 h-5 justify-center items-center border-2 border-gray-900">
              <Text className="text-white text-[10px] font-bold">{unreadCount > 9 ? '9+' : unreadCount}</Text>
            </View>
          )}
        </TouchableOpacity>
        
        <TouchableOpacity onPress={onProfilePress} className="ml-3">
          <UserCircle size={32} color="#3B82F6" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default Header;
