import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Dashboard from '../screens/admin/Dashboard';
import AddEvent from '../screens/admin/AddEvent';
import EditEvent from '../screens/admin/EditEvent';
import AdminEventBookings from '../screens/admin/AdminEventBookings';
import UserProfile from '../screens/user/UserProfile';
import NotificationScreen from '../screens/user/NotificationScreen';

const Stack = createNativeStackNavigator();

const AdminNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Dashboard" component={Dashboard} />
      <Stack.Screen name="AddEvent" component={AddEvent} />
      <Stack.Screen name="EditEvent" component={EditEvent} />
      <Stack.Screen name="AdminEventBookings" component={AdminEventBookings} />
      <Stack.Screen name="UserProfile" component={UserProfile} />
      <Stack.Screen name="Notifications" component={NotificationScreen} />
    </Stack.Navigator>
  );
};

export default AdminNavigator;
