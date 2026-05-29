import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from '../screens/user/HomeScreen';
import EventDetail from '../screens/user/EventDetail';
import UserProfile from '../screens/user/UserProfile';
import NotificationScreen from '../screens/user/NotificationScreen';
import AIChatScreen from '../screens/user/AIChatScreen';

const Stack = createNativeStackNavigator();

const UserNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Home" component={HomeScreen} />
      <Stack.Screen name="EventDetail" component={EventDetail} />
      <Stack.Screen name="UserProfile" component={UserProfile} />
      <Stack.Screen name="Notifications" component={NotificationScreen} />
      <Stack.Screen name="AIChat" component={AIChatScreen} />
    </Stack.Navigator>
  );
};

export default UserNavigator;
