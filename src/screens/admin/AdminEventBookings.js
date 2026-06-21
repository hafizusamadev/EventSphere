import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft, Users, Trash2, XCircle } from 'lucide-react-native';
import { getEventBookings, cancelBooking, deleteBooking } from '../../services/bookingService';

const AdminEventBookings = ({ route, navigation }) => {
  const { event } = route.params;
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    const { data } = await getEventBookings(event.id);
    if (data) {
      setBookings(data);
    }
    setLoading(false);
  };

  const handleCancel = (booking) => {
    Alert.alert('Cancel Booking', 'Cancel this user\'s booking? The seat will be restored.', [
      { text: 'No', style: 'cancel' },
      { text: 'Yes', style: 'destructive', onPress: async () => {
        const { error } = await cancelBooking(booking);
        if (error) {
          Alert.alert('Error', error.message);
        } else {
          Alert.alert('Success', 'Booking cancelled.');
          fetchBookings();
        }
      }}
    ]);
  };

  const handleDelete = (booking) => {
    Alert.alert('Delete Record', 'Permanently delete this booking record?', [
      { text: 'No', style: 'cancel' },
      { text: 'Yes', style: 'destructive', onPress: async () => {
        const { error } = await deleteBooking(booking);
        if (error) {
          Alert.alert('Error', error.message);
        } else {
          Alert.alert('Success', 'Booking deleted.');
          fetchBookings();
        }
      }}
    ]);
  };

  const renderItem = ({ item }) => (
    <View className="bg-gray-800 p-4 rounded-xl mb-3 border border-gray-700">
      <View className="flex-row justify-between items-start mb-2">
        <View className="flex-1">
          <Text className="text-white font-bold text-lg">{item.users?.name || 'Unknown User'}</Text>
          <Text className="text-gray-400 text-sm">{item.users?.email || 'No email'}</Text>
        </View>
        <View className={`px-3 py-1 rounded-full ${item.status === 'confirmed' ? 'bg-green-600/20 border border-green-500/30' : 'bg-red-600/20 border border-red-500/30'}`}>
          <Text className={`text-xs font-bold uppercase tracking-wider ${item.status === 'confirmed' ? 'text-green-400' : 'text-red-400'}`}>
            {item.status}
          </Text>
        </View>
      </View>
      
      <Text className="text-gray-500 text-xs mb-3">Booked on: {new Date(item.created_at).toLocaleString()}</Text>

      <View className="flex-row justify-end space-x-3 pt-3 border-t border-gray-700">
        {item.status === 'confirmed' && (
          <TouchableOpacity 
            onPress={() => handleCancel(item)}
            className="flex-row items-center bg-yellow-500/10 px-3 py-2 rounded-lg border border-yellow-500/20 mr-2"
          >
            <XCircle color="#EAB308" size={16} />
            <Text className="text-yellow-500 text-xs font-bold ml-2">Cancel</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity 
          onPress={() => handleDelete(item)}
          className="flex-row items-center bg-red-500/10 px-3 py-2 rounded-lg border border-red-500/20"
        >
          <Trash2 color="#EF4444" size={16} />
          <Text className="text-red-400 text-xs font-bold ml-2">Delete</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-900 border-t border-gray-800">
      {/* Header Area */}
      <View className="flex-row items-center px-4 py-4 border-b border-gray-800">
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          className="p-2 bg-gray-800 rounded-full"
        >
          <ChevronLeft color="#fff" size={24} />
        </TouchableOpacity>
        <View className="ml-4 flex-1">
          <Text className="text-white text-xl font-bold" numberOfLines={1}>Event Bookings</Text>
          <Text className="text-gray-400 text-sm" numberOfLines={1}>{event.title}</Text>
        </View>
      </View>

      {/* Main Content */}
      <View className="p-4 flex-1">
        <View className="flex-row items-center mb-6 bg-blue-600/10 p-4 rounded-xl border border-blue-500/20">
          <Users color="#3B82F6" size={24} />
          <View className="ml-3">
            <Text className="text-blue-400 text-sm font-bold uppercase tracking-wider">Total Bookings</Text>
            <Text className="text-white text-2xl font-black">{bookings.length}</Text>
          </View>
        </View>

        {loading ? (
          <ActivityIndicator size="large" color="#3B82F6" className="mt-10" />
        ) : (
          <FlatList
            data={bookings}
            renderItem={renderItem}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <View className="items-center justify-center mt-20">
                <Text className="text-gray-400">No bookings for this event yet.</Text>
              </View>
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default AdminEventBookings;
