import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, Animated, Modal, Linking, Alert } from 'react-native';
import { CalendarIcon, MapPinIcon, UsersIcon, ChevronLeft } from 'lucide-react-native';
import { TouchableOpacity } from 'react-native';
import { bookEvent, getUserBookings } from '../../services/bookingService';
import { useAuthStore } from '../../store/useAuthStore';
import Button from '../../components/common/Button';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const EventDetail = ({ route, navigation }) => {
  const { event } = route.params;
  const user = useAuthStore(state => state.user);
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (user) {
      checkBookingStatus();
    }
  }, [user]);

  const checkBookingStatus = async () => {
    const { data } = await getUserBookings(user.id);
    if (data) {
      const isBooked = data.some(b => b.event_id === event.id && b.status === 'confirmed');
      if (isBooked) {
        setBooked(true);
      }
    }
  };

  const handleBook = async () => {
    if (!user) return alert('Please sign in to book events');
    
    setBooking(true);
    const { error } = await bookEvent(user.id, event.id);
    
    setBooking(false);
    if (error) {
      alert(error.message);
    } else {
      setBooked(true);
      setShowModal(true);
    }
  };

  const handleOpenWebsite = async () => {
    if (!event.website) return;
    try {
      const supported = await Linking.canOpenURL(event.website);
      if (supported) {
        await Linking.openURL(event.website);
      } else {
        Alert.alert("Invalid URL", "Cannot open the website link provided.");
      }
    } catch (error) {
      Alert.alert("Error", "An unexpected error occurred while trying to open the website.");
    }
  };

  return (
    <View className="flex-1 bg-gray-900">
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: insets.bottom > 0 ? insets.bottom + 80 : 96 }}>
        <View className="relative">
          <Image 
            source={{ uri: event.image_url || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1000' }} 
            className="w-full h-72" 
          />
          
          {/* Back button overlay */}
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            className="absolute top-12 left-4 w-10 h-10 bg-black/50 rounded-full justify-center items-center"
          >
            <ChevronLeft color="#fff" size={24} />
          </TouchableOpacity>
        </View>

        <View className="p-6">
          <View className="flex-row justify-between items-start mb-4">
            <Text className="text-3xl font-extrabold text-white flex-1 pr-4">{event.title}</Text>
            <Text className="text-2xl font-bold text-blue-500">${event.price}</Text>
          </View>
          
          <View className="bg-gray-800 rounded-2xl p-4 mb-6">
            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-full bg-blue-500/20 justify-center items-center mr-4">
                <CalendarIcon size={20} color="#3B82F6" />
              </View>
              <View>
                <Text className="text-gray-400 text-xs">Date & Time</Text>
                <Text className="text-white font-semibold mt-1">
                  {new Date(event.date).toLocaleString()}
                </Text>
              </View>
            </View>

            <View className="flex-row items-center mb-4">
              <View className="w-10 h-10 rounded-full bg-blue-500/20 justify-center items-center mr-4">
                <MapPinIcon size={20} color="#3B82F6" />
              </View>
              <View>
                <Text className="text-gray-400 text-xs">Location</Text>
                <Text className="text-white font-semibold mt-1">{event.location}</Text>
              </View>
            </View>

            <View className="flex-row items-center">
              <View className="w-10 h-10 rounded-full bg-blue-500/20 justify-center items-center mr-4">
                <UsersIcon size={20} color="#3B82F6" />
              </View>
              <View>
                <Text className="text-gray-400 text-xs">Available Seats</Text>
                <Text className="text-white font-semibold mt-1">{event.available_seats} remaining</Text>
              </View>
            </View>
          </View>

          {event.website ? (
            <View className="mb-6">
              <Button 
                title="Visit Official Website" 
                onPress={handleOpenWebsite} 
                type="secondary"
              />
            </View>
          ) : null}

          <Text className="text-white text-xl font-bold mb-3">About this event</Text>
          <Text className="text-gray-400 leading-relaxed text-base mb-8">
            {event.description || "No description provided for this event."}
          </Text>
          
        </View>
      </ScrollView>

      {/* Sticky Bottom Bar */}
      <View 
        style={{ paddingBottom: insets.bottom > 0 ? insets.bottom + 8 : 16 }}
        className="absolute bottom-0 left-0 right-0 p-4 bg-gray-900 border-t border-gray-800"
      >
        <Button 
          title={booked ? "Event Already Booked" : "Book Now"} 
          onPress={handleBook}
          loading={booking}
          disabled={booked || event.available_seats <= 0}
        />
      </View>

      {/* Booking Confirmation Modal */}
      <Modal visible={showModal} transparent={true} animationType="fade">
        <View className="flex-1 justify-center items-center bg-black/80 px-4">
          <View className="bg-gray-800 p-6 rounded-2xl w-full max-w-sm items-center border border-gray-700">
            <View className="w-16 h-16 bg-green-500/20 rounded-full justify-center items-center mb-4">
              <Text className="text-green-500 text-3xl">✓</Text>
            </View>
            <Text className="text-white text-2xl font-bold mb-2">Booking Confirmed!</Text>
            <Text className="text-gray-400 text-center mb-6">
              You have successfully booked your ticket for {event.title}.
            </Text>
            <Button 
              title="View Bookings" 
              onPress={() => {
                setShowModal(false);
                navigation.navigate('UserProfile');
              }}
            />
            <View className="mt-3 w-full">
              <Button 
                title="Close" 
                type="secondary"
                onPress={() => setShowModal(false)}
              />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default EventDetail;
