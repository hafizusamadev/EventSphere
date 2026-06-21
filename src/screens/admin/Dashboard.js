import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { CalendarPlusIcon, Trash2Icon, UserCheck, UserX, PencilIcon, Users } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '../../components/Header';
import { useEventStore } from '../../store/useEventStore';
import { deleteEvent } from '../../services/eventService';
import { useAuthStore } from '../../store/useAuthStore';
import { getUsers, updateUserRole } from '../../services/userService';
import { supabase } from '../../services/supabaseClient';
import { getAllBookings, updateBookingStatus, deleteBooking } from '../../services/bookingService';

const IMMUTABLE_ADMIN_EMAIL = 'admin@eventsphere.com';

const Dashboard = () => {
  const navigation = useNavigation();
  const { events, isLoading, fetchEvents } = useEventStore();
  const logout = useAuthStore(state => state.logout);
  const [activeTab, setActiveTab] = useState('events'); // 'events' | 'users' | 'bookings'
  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(false);
  const [allBookings, setAllBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (activeTab === 'events') {
      fetchEvents();
    } else if (activeTab === 'users') {
      loadUsers();
    } else if (activeTab === 'bookings') {
      loadAllBookings();
    }
  }, [activeTab]);

  useEffect(() => {
    let channel;
    if (activeTab === 'users') {
      channel = supabase
        .channel('public:users:admin')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, () => {
          loadUsers();
        })
        .subscribe();
    }
    return () => {
      if (channel) supabase.removeChannel(channel);
    };
  }, [activeTab]);

  const loadUsers = async () => {
    setUsersLoading(true);
    const { data } = await getUsers();
    if (data) setUsers(data);
    setUsersLoading(false);
  };

  const loadAllBookings = async () => {
    setBookingsLoading(true);
    const { data } = await getAllBookings();
    if (data) setAllBookings(data);
    setBookingsLoading(false);
  };

  const handleBookingStatus = async (id, status) => {
    await updateBookingStatus(id, status);
    loadAllBookings();
  };

  const handleBookingDelete = async (booking) => {
    await deleteBooking(booking);
    loadAllBookings();
  };

  const handleDeleteEvent = async (id) => {
    const { error } = await deleteEvent(id);
    if (!error) {
      alert('Event deleted');
      fetchEvents();
    } else {
      alert(error.message);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    const { error } = await updateUserRole(userId, newRole);
    if (!error) {
      alert(`Role updated to ${newRole}`);
      loadUsers();
    } else {
      alert("Error updating role: " + error.message);
    }
  };

  const renderEventItem = ({ item }) => (
    <View className="bg-gray-800 p-4 rounded-xl mb-3 flex-row justify-between items-center border border-gray-700">
      <View className="flex-1 pr-4">
        <Text className="text-white font-bold text-lg" numberOfLines={1}>{item.title}</Text>
        <Text className="text-gray-400 text-sm mt-1">{item.category} • {item.available_seats} seats left</Text>
      </View>
      <View className="flex-row">
        <TouchableOpacity 
          onPress={() => navigation.navigate('AdminEventBookings', { event: item })}
          className="bg-green-500/10 p-2 rounded-full border border-green-500/20 mr-2"
        >
          <Users color="#10B981" size={20} />
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => navigation.navigate('EditEvent', { event: item })}
          className="bg-blue-500/10 p-2 rounded-full border border-blue-500/20 mr-2"
        >
          <PencilIcon color="#3B82F6" size={20} />
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => handleDeleteEvent(item.id)}
          className="bg-red-500/10 p-2 rounded-full border border-red-500/20"
        >
          <Trash2Icon color="#EF4444" size={20} />
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderUserItem = ({ item }) => {
    const isImmutable = item.email === IMMUTABLE_ADMIN_EMAIL;
    
    return (
      <View className="bg-gray-800 p-4 rounded-xl mb-3 border border-gray-700">
        <Text className="text-white font-bold text-lg mb-1">{item.name || 'Unnamed'}</Text>
        <Text className="text-gray-400 text-sm mb-1">Email: {item.email}</Text>
        <Text className="text-gray-500 text-xs mb-3">UID: {item.id}</Text>
        
        <View className="flex-row items-center justify-between mt-2 pt-3 border-t border-gray-700">
          <View className="bg-blue-600/20 px-3 py-1 rounded-full">
            <Text className="text-blue-400 text-xs font-medium uppercase tracking-wider">{item.role}</Text>
          </View>
          
          {!isImmutable && (
            <View className="flex-row">
              {item.role === 'user' ? (
                <TouchableOpacity 
                  onPress={() => handleRoleChange(item.id, 'admin')}
                  className="flex-row items-center bg-gray-700 px-3 py-2 rounded-lg ml-2"
                >
                  <UserCheck color="#10B981" size={16} />
                  <Text className="text-white text-xs font-bold ml-2">Make Admin</Text>
                </TouchableOpacity>
              ) : (
                <TouchableOpacity 
                  onPress={() => handleRoleChange(item.id, 'user')}
                  className="flex-row items-center bg-gray-700 px-3 py-2 rounded-lg ml-2"
                >
                  <UserX color="#F59E0B" size={16} />
                  <Text className="text-white text-xs font-bold ml-2">Make User</Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </View>
    );
  };

  const renderBookingItem = ({ item }) => (
    <View className="bg-gray-800 p-4 rounded-xl mb-3 border border-gray-700">
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <Text className="text-white font-bold text-lg">{item.users?.email || 'Unknown User'}</Text>
          <Text className="text-blue-400 text-sm font-semibold">{item.events?.title || 'Unknown Event'}</Text>
        </View>
        <View className={`px-3 py-1 rounded-full ${item.status === 'confirmed' ? 'bg-green-600/20 border border-green-500/30' : 'bg-red-600/20 border border-red-500/30'}`}>
          <Text className={`text-xs font-bold uppercase tracking-wider ${item.status === 'confirmed' ? 'text-green-400' : 'text-red-400'}`}>
            {item.status}
          </Text>
        </View>
      </View>
      
      <Text className="text-gray-500 text-xs mb-3">Booked on: {new Date(item.created_at).toLocaleString()}</Text>

      <View className="flex-row justify-end space-x-3 pt-3 border-t border-gray-700">
        {item.status === 'confirmed' ? (
          <TouchableOpacity 
            onPress={() => handleBookingStatus(item.id, 'cancelled')}
            className="bg-yellow-500/10 px-3 py-2 rounded-lg border border-yellow-500/20 mr-2"
          >
            <Text className="text-yellow-500 text-xs font-bold">Cancel</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity 
            onPress={() => handleBookingStatus(item.id, 'confirmed')}
            className="bg-green-500/10 px-3 py-2 rounded-lg border border-green-500/20 mr-2"
          >
            <Text className="text-green-500 text-xs font-bold">Confirm</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity 
          onPress={() => handleBookingDelete(item)}
          className="flex-row items-center bg-red-500/10 px-3 py-2 rounded-lg border border-red-500/20"
        >
          <Trash2Icon color="#EF4444" size={16} />
          <Text className="text-red-400 text-xs font-bold ml-2">Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <View className="flex-1 bg-gray-900">
      <Header title="Admin Panel" onProfilePress={() => navigation.navigate('UserProfile')} />
      
      {/* Custom Tabs */}
      <View className="flex-row px-4 mt-4">
        <TouchableOpacity 
          onPress={() => setActiveTab('events')}
          className={`flex-1 py-3 items-center border-b-2 ${activeTab === 'events' ? 'border-blue-500' : 'border-transparent'}`}
        >
          <Text className={`font-bold ${activeTab === 'events' ? 'text-blue-500' : 'text-gray-400'}`}>EVENTS</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => setActiveTab('users')}
          className={`flex-1 py-3 items-center border-b-2 ${activeTab === 'users' ? 'border-blue-500' : 'border-transparent'}`}
        >
          <Text className={`font-bold ${activeTab === 'users' ? 'text-blue-500' : 'text-gray-400'}`}>USERS</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          onPress={() => setActiveTab('bookings')}
          className={`flex-1 py-3 items-center border-b-2 ${activeTab === 'bookings' ? 'border-blue-500' : 'border-transparent'}`}
        >
          <Text className={`font-bold ${activeTab === 'bookings' ? 'text-blue-500' : 'text-gray-400'}`}>BOOKINGS</Text>
        </TouchableOpacity>
      </View>

      <View className="p-4 flex-1">
        {activeTab === 'events' ? (
          <>
            <View className="flex-row justify-between items-center mb-6 mt-2">
              <Text className="text-white text-xl font-bold">Manage Events</Text>
              <TouchableOpacity 
                onPress={() => navigation.navigate('AddEvent')}
                className="flex-row items-center bg-blue-600 px-4 py-2 rounded-full"
              >
                <CalendarPlusIcon color="#FFF" size={16} />
                <Text className="text-white font-bold ml-2">Add Event</Text>
              </TouchableOpacity>
            </View>

            <FlatList
              data={events}
              renderItem={renderEventItem}
              keyExtractor={(item) => item.id.toString()}
              showsVerticalScrollIndicator={false}
              refreshControl={<RefreshControl refreshing={isLoading} onRefresh={fetchEvents} tintColor="#3B82F6" />}
              contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
              ListEmptyComponent={
                <View className="items-center justify-center mt-20">
                  <Text className="text-gray-400">No events found. Start creating!</Text>
                </View>
              }
            />
          </>
        ) : activeTab === 'users' ? (
          <>
            <View className="flex-row justify-between items-center mb-6 mt-2">
              <Text className="text-white text-xl font-bold">Manage Users</Text>
            </View>

            <FlatList
              data={users}
              renderItem={renderUserItem}
              keyExtractor={(item) => item.id.toString()}
              showsVerticalScrollIndicator={false}
              refreshControl={<RefreshControl refreshing={usersLoading} onRefresh={loadUsers} tintColor="#3B82F6" />}
              contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
              ListEmptyComponent={
                <View className="items-center justify-center mt-20">
                  <Text className="text-gray-400">No users found.</Text>
                </View>
              }
            />
          </>
        ) : (
          <>
            <View className="flex-row justify-between items-center mb-6 mt-2">
              <Text className="text-white text-xl font-bold">Manage All Bookings</Text>
            </View>

            <FlatList
              data={allBookings}
              renderItem={renderBookingItem}
              keyExtractor={(item) => item.id.toString()}
              showsVerticalScrollIndicator={false}
              refreshControl={<RefreshControl refreshing={bookingsLoading} onRefresh={loadAllBookings} tintColor="#3B82F6" />}
              contentContainerStyle={{ paddingBottom: insets.bottom + 16 }}
              ListEmptyComponent={
                <View className="items-center justify-center mt-20">
                  <Text className="text-gray-400">No bookings found.</Text>
                </View>
              }
            />
          </>
        )}
      </View>
    </View>
  );
};

export default Dashboard;
