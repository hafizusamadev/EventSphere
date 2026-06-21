import React, { useEffect, useCallback } from 'react';
import { View, Text, FlatList, TouchableOpacity, Animated } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Bell, CheckCircle, AlertTriangle, RefreshCcw } from 'lucide-react-native';
import { useNotificationStore } from '../../store/useNotificationStore';
import { markAllAsRead } from '../../services/notificationService';
import { useAuthStore } from '../../store/useAuthStore';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

// Helper to safely format dates
const safeFormatDate = (dateString) => {
  if (!dateString) return 'Unknown date';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Unknown date';
    return date.toLocaleString();
  } catch (error) {
    return 'Unknown date';
  }
};

// Skeleton component for loading state
const SkeletonNotification = () => (
  <View className="p-4 rounded-xl mb-3 border bg-gray-800/50 border-gray-700/50">
    <View className="flex-row items-start">
      <View className="w-10 h-10 rounded-full mr-3 bg-gray-700 animate-pulse" />
      <View className="flex-1">
        <View className="flex-row justify-between items-start">
          <View className="h-5 bg-gray-700 rounded w-3/4 animate-pulse" />
        </View>
        <View className="h-4 bg-gray-700 rounded w-full mt-2 animate-pulse" />
        <View className="h-4 bg-gray-700 rounded w-5/6 mt-1 animate-pulse" />
        <View className="h-3 bg-gray-700 rounded w-1/4 mt-3 animate-pulse" />
      </View>
    </View>
  </View>
);

const NotificationItem = React.memo(({ item, onMarkAsRead }) => {
  const renderRightActions = (progress, dragX) => {
    const scale = dragX.interpolate({
      inputRange: [-100, 0],
      outputRange: [1, 0],
      extrapolate: 'clamp',
    });

    return (
      <TouchableOpacity 
        onPress={() => onMarkAsRead(item.id)}
        className="bg-green-500 justify-center items-center w-20 mb-3 rounded-xl ml-3"
      >
        <Animated.View style={{ transform: [{ scale }] }}>
          <CheckCircle color="#FFF" size={24} />
          <Text className="text-white text-xs font-bold mt-1">Read</Text>
        </Animated.View>
      </TouchableOpacity>
    );
  };

  return (
    <Swipeable
      renderRightActions={!item.is_read ? renderRightActions : undefined}
      onSwipeableOpen={() => {
        if (!item.is_read) onMarkAsRead(item.id);
      }}
    >
      <TouchableOpacity 
        activeOpacity={0.8}
        onPress={() => {
          if (!item.is_read) onMarkAsRead(item.id);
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
            <Text className="text-gray-500 text-xs mt-2">{safeFormatDate(item.created_at)}</Text>
          </View>
        </View>
      </TouchableOpacity>
    </Swipeable>
  );
});

const NotificationScreen = ({ navigation }) => {
  const { notifications, isLoading, error, markAsRead, fetchNotifications } = useNotificationStore();
  const user = useAuthStore(state => state.user);

  useEffect(() => {
    if (user?.id) {
      fetchNotifications(user.id);
    }
  }, [user?.id]);

  const handleMarkAllAsRead = async () => {
    if (user?.id) {
      await markAllAsRead(user.id);
      fetchNotifications(user.id);
    }
  };

  const handleRetry = () => {
    if (user?.id) {
      fetchNotifications(user.id);
    }
  };

  const renderItem = useCallback(({ item }) => (
    <NotificationItem item={item} onMarkAsRead={markAsRead} />
  ), [markAsRead]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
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
          {!isLoading && !error && notifications?.length > 0 && (
            <TouchableOpacity onPress={handleMarkAllAsRead}>
              <Text className="text-blue-500 font-bold">Mark all read</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Main Content */}
        <View className="p-4 flex-1">
          {isLoading ? (
            <View>
              {[1, 2, 3, 4, 5].map(key => <SkeletonNotification key={key} />)}
            </View>
          ) : error ? (
            <View className="items-center justify-center mt-20 flex-1">
              <View className="w-16 h-16 rounded-full bg-red-500/10 justify-center items-center mb-4">
                <AlertTriangle size={32} color="#EF4444" />
              </View>
              <Text className="text-white font-bold text-lg mb-2">Unable to load notifications</Text>
              <Text className="text-gray-400 text-center px-8 mb-6">
                We couldn't reach the server. Please check your connection and try again.
              </Text>
              <TouchableOpacity 
                onPress={handleRetry}
                className="flex-row items-center bg-blue-600 px-6 py-3 rounded-full"
              >
                <RefreshCcw size={18} color="#FFF" className="mr-2" />
                <Text className="text-white font-bold ml-2">Retry</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <FlatList
              data={notifications}
              renderItem={renderItem}
              keyExtractor={(item) => item?.id ? item.id.toString() : Math.random().toString()}
              showsVerticalScrollIndicator={false}
              initialNumToRender={10}
              maxToRenderPerBatch={10}
              windowSize={5}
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
    </GestureHandlerRootView>
  );
};

export default NotificationScreen;
