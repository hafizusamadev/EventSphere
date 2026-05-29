import React from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import { CalendarIcon, MapPinIcon } from 'lucide-react-native';

const EventCard = ({ event, onPress }) => {
  return (
    <TouchableOpacity 
      activeOpacity={0.8}
      onPress={onPress}
      className="bg-gray-800 rounded-2xl overflow-hidden mb-4 border border-gray-700 shadow-lg"
    >
      <Image 
        source={{ uri: event.image_url || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&q=80&w=1000' }} 
        className="w-full h-48 object-cover"
        resizeMode="cover"
      />
      <View className="p-4">
        <View className="flex-row justify-between items-start mb-2">
          <Text className="text-white font-bold text-xl flex-1 pr-2" numberOfLines={2}>
            {event.title}
          </Text>
          <Text className="text-blue-500 font-bold text-lg">${event.price}</Text>
        </View>
        
        <View className="flex-row items-center mb-1">
          <CalendarIcon size={16} color="#9CA3AF" />
          <Text className="text-gray-400 text-sm ml-2">
            {new Date(event.date).toLocaleDateString()}
          </Text>
        </View>
        
        <View className="flex-row items-center">
          <MapPinIcon size={16} color="#9CA3AF" />
          <Text className="text-gray-400 text-sm ml-2" numberOfLines={1}>
            {event.location}
          </Text>
        </View>

        <View className="flex-row justify-between items-center mt-4">
          <View className="bg-blue-600/20 px-3 py-1 rounded-full">
            <Text className="text-blue-400 text-xs font-medium">{event.category}</Text>
          </View>
          <Text className="text-gray-400 text-xs font-medium">
            {event.available_seats} seats left
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default EventCard;
