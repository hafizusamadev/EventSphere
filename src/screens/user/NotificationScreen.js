import React, { useEffect } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, SafeAreaView, Animated } from 'react-native';
import { ChevronLeft, Bell, CheckCircle } from 'lucide-react-native';
import { useNotificationStore } from '../../store/useNotificationStore';
import { markAllAsRead } from '../../services/notificationService';
import { useAuthStore } from '../../store/useAuthStore';
import Swipeable from 'react-native-gesture-handler/Swipeable';

const NotificationScreen = ({ navigation }) => {
  const { notifications, isLoading, markAsRead, fetchNotifications } = useNotificationStore();
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    if (user?.id) {
      fetchNotifications(user.id);
    }
  }, [user]);

  const handleMarkAllAsRead = async () => {
    if (user?.id) {
      await markAllAsRead(user.id);
      fetchNotifications(user.id);
    }
  };

  const renderRightActions = (progress, dragX, item) => {
    const scale = dragX.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <TouchableOpacity 
        onPress={() => markAsRead(item.id)}
        className="bg-green-500 justify-center items-center w-20 mb-3 rounded-xl ml-3"
      >
        <Animated.View style={{ transform: [{ scale }] }}>
          <CheckCircle color="#FFF" size={24} />
          <Text className="text-white text-xs font-bold mt-1">Read</Text>
        </Animated.View>
      </TouchableOpacity>
    );
  };

  const renderItem = ({ item }) => (
    <Swipeable
      renderRightActions={!item.is_read ? (progress, dragX) => renderRightActions(progress, dragX, item) : undefined}
      onSwipeableRightOpen={() => markAsRead(item.id)}
    >
      <TouchableOpacity 
        activeOpacity={0.8}
        onPress={() => {
          if (!item.is_read) markAsRead(item.id);
        }}
        className={`p-4 rounded-xl mb-3 border ${item.is_read ? 'bg-gray-800 border-gray-700' : 'bg-gray-800/80 border-blue-500/50'}`}
      >
        <View className="flex-row items-start">
          <View className={`w-10 h-10 rounded-full justify-center items-center mr-3 ${item.is_read ? 'bg-gray-700' : 'bg-blue-500/20'}`}>
            <Bell size={20} color={item.is_read ? '#9CA3AF' : '#3B82F6'} />
          </View>
          <View className="flex-1">
            <View className="flex-row justify-between items-start">
              <Text className={`font-bold text-base flex-1 pr-2 ${item.is_read ? 'text-gray-300' : 'text-white'}`}>
                {item.title}
              </Text>
              {!item.is_read && (
                <View className="w-2 h-2 rounded-full bg-blue-500 mt-2" />
              )}
            </View>
            <Text className="text-gray-400 text-sm mt-1 leading-5">{item.message}</Text>
            <Text className="text-gray-500 text-xs mt-2">{new Date(item.created_at).toLocaleString()}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Swipeable>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-900 border-t border-gray-800">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-4 border-b border-gray-800">
        <View className="flex-row items-center">
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            className="p-2 bg-gray-800 rounded-full mr-3"
          >
            <ChevronLeft color="#fff" size={24} />
          </TouchableOpacity>
          <Text className="text-white text-xl font-bold">Notifications</Text>
        </View>
        <TouchableOpacity onPress={handleMarkAllAsRead}>
          <Text className="text-blue-500 font-bold">Mark all read</Text>
        </TouchableOpacity>
      </View>

      {/* Main Content */}
      <View className="p-4 flex-1">
        {isLoading ? (
          <ActivityIndicator size="large" color="#3B82F6" className="mt-10" />
        ) : (
          <FlatList
            data={notifications}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View className="items-center justify-center mt-20">
                <View className="w-16 h-16 rounded-full bg-gray-800 justify-center items-center mb-4">
                  <Bell size={32} color="#4B5563" />
                </View>
                <Text className="text-white font-bold text-lg">No Notifications Yet</Text>
                <Text className="text-gray-500 text-center mt-2 px-8">
                  When you get updates about events, they'll show up here.
                </Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default NotificationScreen;
