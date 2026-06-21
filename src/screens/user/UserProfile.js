import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, Image, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { decode } from 'base64-arraybuffer';
import { ChevronLeft, LogOut, Camera } from 'lucide-react-native';
import { supabase } from '../../services/supabaseClient';
import { getUserDetails, updateUserProfile } from '../../services/userService';
import { getUserBookings, cancelBooking } from '../../services/bookingService';
import { useAuthStore } from '../../store/useAuthStore';
import Button from '../../components/common/Button';

const UserProfile = () => {
  const navigation = useNavigation();
  const { user, logout } = useAuthStore();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [bookings, setBookings] = useState([]);
  const [bookingsLoading, setBookingsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    setLoading(true);
    const { data, error } = await getUserDetails(user.id);
    if (!error && data) {
      setProfile(data);
    }
    
    setBookingsLoading(true);
    const { data: bookingsData } = await getUserBookings(user.id);
    if (bookingsData) setBookings(bookingsData);
    setBookingsLoading(false);

    setLoading(false);
  };

  const handleCancelBooking = async (booking) => {
    Alert.alert('Cancel Booking', 'Are you sure you want to cancel this booking?', [
      { text: 'No', style: 'cancel' },
      { text: 'Yes', style: 'destructive', onPress: async () => {
        const { error } = await cancelBooking(booking);
        if (error) {
          Alert.alert('Error', error.message);
        } else {
          Alert.alert('Success', 'Booking cancelled successfully');
          loadProfile(); 
        }
      }}
    ]);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    logout();
  };

  const uploadImage = async () => {
    if (uploading) return;
    try {
      setUploading(true);
      
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.5,
        base64: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        setUploading(false);
        return;
      }

      const imgAsset = result.assets[0];
      const filePath = `${user.id}/${Date.now()}.jpg`;

      // Upload image to Supabase Storage
      const { data, error: uploadError } = await supabase.storage
        .from('user_profiles')
        .upload(filePath, decode(imgAsset.base64), { 
          contentType: 'image/jpeg',
          upsert: true 
        });

      if (uploadError) throw uploadError;

      // Get Public URL
      const { data: { publicUrl } } = supabase.storage
        .from('user_profiles')
        .getPublicUrl(filePath);

      // Update Database
      const { data: updatedProfile, error: updateError } = await updateUserProfile(user.id, {
        avatar_url: publicUrl
      });

      if (updateError) throw updateError;
      
      setProfile(updatedProfile);
      Alert.alert('Success', 'Profile image updated successfully');

    } catch (error) {
      Alert.alert('Upload Error', error.message);
    } finally {
      setUploading(false);
    }
  };

  if (loading || !profile) {
    return (
      <View className="flex-1 bg-gray-900 justify-center items-center">
        <ActivityIndicator size="large" color="#3B82F6" />
      </View>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-900">
      {/* Header Area */}
      <View className="flex-row items-center px-4 py-4 border-b border-gray-800">
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          className="p-2 bg-gray-800 rounded-full"
        >
          <ChevronLeft color="#fff" size={24} />
        </TouchableOpacity>
        <Text className="text-white text-xl font-bold ml-4">User Profile</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: 24, alignItems: 'center' }}>
        {/* Avatar Section */}
        <View className="relative mb-8">
          <View className="w-32 h-32 rounded-full overflow-hidden bg-gray-800 border-4 border-gray-700">
            {profile.avatar_url ? (
              <Image 
                source={{ uri: profile.avatar_url }} 
                className="w-full h-full object-cover" 
              />
            ) : (
              <View className="flex-1 justify-center items-center bg-gray-800">
                <Text className="text-gray-500 text-4xl">{profile.name?.[0]?.toUpperCase() || 'U'}</Text>
              </View>
            )}
          </View>
          
          <TouchableOpacity 
            onPress={uploadImage}
            disabled={uploading}
            className="absolute bottom-0 right-0 p-3 bg-blue-600 rounded-full border-4 border-gray-900 shadow-lg"
          >
            {uploading ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Camera color="#fff" size={20} />
            )}
          </TouchableOpacity>
        </View>

        {/* User Info Fields */}
        <View className="w-full bg-gray-800 rounded-2xl p-6 mb-8 border border-gray-700">
          <View className="mb-6">
            <Text className="text-gray-400 text-xs mb-1 uppercase tracking-wider font-semibold">Full Name</Text>
            <Text className="text-white text-lg font-medium">{profile.name || 'Not provided'}</Text>
          </View>

          <View className="mb-6">
            <Text className="text-gray-400 text-xs mb-1 uppercase tracking-wider font-semibold">Email Address</Text>
            <Text className="text-white text-lg font-medium">{profile.email}</Text>
          </View>

          <View className="mb-6">
            <Text className="text-gray-400 text-xs mb-1 uppercase tracking-wider font-semibold">Role</Text>
            <View className="self-start bg-blue-600/20 px-3 py-1 mt-1 rounded-full border border-blue-500/30">
              <Text className="text-blue-400 text-sm font-bold uppercase tracking-wider">{profile.role}</Text>
            </View>
          </View>

          <View>
            <Text className="text-gray-400 text-xs mb-1 uppercase tracking-wider font-semibold">Unique ID</Text>
            <Text className="text-gray-500 text-sm font-mono">{profile.id}</Text>
          </View>
        </View>

        {/* Booking History */}
        <View className="w-full mb-8">
          <Text className="text-white text-xl font-bold mb-4">Booking History</Text>
          {bookingsLoading ? (
            <ActivityIndicator color="#3B82F6" />
          ) : bookings.length === 0 ? (
            <Text className="text-gray-400">No bookings found.</Text>
          ) : (
            bookings.map((item) => (
              <View key={item.id} className="w-full bg-gray-800 rounded-2xl p-4 mb-3 border border-gray-700">
                <Text className="text-white font-bold text-lg mb-1">{item.events?.title || 'Unknown Event'}</Text>
                <Text className="text-gray-400 text-xs mb-3">Booked on: {new Date(item.created_at).toLocaleDateString()}</Text>
                <View className="flex-row justify-between items-center">
                  <View className={`px-3 py-1 rounded-full ${item.status === 'confirmed' ? 'bg-green-600/20 border border-green-500/30' : 'bg-red-600/20 border border-red-500/30'}`}>
                    <Text className={`text-xs font-bold uppercase tracking-wider ${item.status === 'confirmed' ? 'text-green-400' : 'text-red-400'}`}>
                      {item.status}
                    </Text>
                  </View>
                  {item.status === 'confirmed' && (
                    <TouchableOpacity 
                      onPress={() => handleCancelBooking(item)}
                      className="bg-gray-700 px-3 py-2 rounded-lg"
                    >
                      <Text className="text-red-400 text-xs font-bold">Cancel</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            ))
          )}
        </View>

        {/* Logout Button */}
        <Button 
          title="Sign Out" 
          type="danger" 
          onPress={handleLogout}
        />
        
      </ScrollView>
    </SafeAreaView>
  );
};

export default UserProfile;
