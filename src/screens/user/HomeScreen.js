import React, { useEffect, useState } from 'react';
import { View, FlatList, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BotIcon } from 'lucide-react-native';
import Header from '../../components/Header';
import FilterBar from '../../components/FilterBar';
import EventCard from '../../components/EventCard';
import { useEventStore } from '../../store/useEventStore';
import { useAuthStore } from '../../store/useAuthStore';
import { eventAgent } from '../../services/aiAgent';

const HomeScreen = () => {
  const navigation = useNavigation();
  const { events, isLoading, fetchEvents } = useEventStore();
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [isAgentLoading, setIsAgentLoading] = useState(false);

  useEffect(() => {
    fetchEvents();
  }, []);

  const filteredEvents = selectedCategory === 'All' 
    ? events 
    : events.filter(e => e.category === selectedCategory);

  const handleAgentRecommendation = async () => {
    setIsAgentLoading(true);
    const recommended = await eventAgent({ category: selectedCategory });
    setIsAgentLoading(false);
    
    if (recommended && recommended.length > 0) {
      const bestEvent = recommended[0];
      navigation.navigate('EventDetail', { event: bestEvent });
    } else {
      alert("AI Agent couldn't find any recommendations for this category.");
    }
  };

  return (
    <View className="flex-1 bg-gray-900">
      <Header onProfilePress={() => navigation.navigate('UserProfile')} />
      <FilterBar 
        selectedCategory={selectedCategory} 
        onSelectCategory={setSelectedCategory} 
      />
      
      {isLoading ? (
        <ActivityIndicator size="large" color="#3B82F6" className="mt-20" />
      ) : filteredEvents.length > 0 ? (
        <FlatList
          data={filteredEvents}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ padding: 16 }}
          renderItem={({ item }) => (
            <EventCard 
              event={item} 
              onPress={() => navigation.navigate('EventDetail', { event: item })} 
            />
          )}
        />
      ) : (
        <View className="flex-1 justify-center items-center">
          <Text className="text-gray-400 text-lg">No events found for this category.</Text>
        </View>
      )}

      {/* AI Agent Floating Button */}
      <TouchableOpacity 
        onPress={() => navigation.navigate('AIChat')}
        className="absolute bottom-6 right-6 bg-indigo-600 w-16 h-16 rounded-full justify-center items-center shadow-lg border border-indigo-400"
        style={{ shadowColor: '#4f46e5', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 8 }}
      >
        <BotIcon size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

export default HomeScreen;
