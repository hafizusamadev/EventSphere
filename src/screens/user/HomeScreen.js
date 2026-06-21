import React, { useEffect, useState, useRef } from 'react';
import { View, FlatList, ActivityIndicator, Text, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { BotIcon } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Header from '../../components/Header';
import FilterBar from '../../components/FilterBar';
import EventCard from '../../components/EventCard';
import HeroSection from '../../components/HeroSection';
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
  const [filterY, setFilterY] = useState(400); // Default estimate

  const flatListRef = useRef(null);
  const insets = useSafeAreaInsets();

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

  const handleExplore = () => {
    flatListRef.current?.scrollToOffset({ offset: filterY, animated: true });
  };

  return (
    <View className="flex-1 bg-gray-900">
      <Header onProfilePress={() => navigation.navigate('UserProfile')} />
      
      <FlatList
        ref={flatListRef}
        data={filteredEvents}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={{ paddingBottom: 100 + insets.bottom }}
        ListHeaderComponent={
          <View>
            <HeroSection onExplorePress={handleExplore} />
            <View onLayout={(e) => setFilterY(e.nativeEvent.layout.y)}>
              <FilterBar 
                selectedCategory={selectedCategory} 
                onSelectCategory={setSelectedCategory} 
              />
            </View>
            {isLoading && (
              <ActivityIndicator size="large" color="#3B82F6" className="mt-10 mb-4" />
            )}
          </View>
        }
        ListEmptyComponent={
          !isLoading ? (
            <View className="flex-1 justify-center items-center py-20">
              <Text className="text-gray-400 text-lg">No events found for this category.</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <View className="px-4">
            <EventCard 
              event={item} 
              onPress={() => navigation.navigate('EventDetail', { event: item })} 
            />
          </View>
        )}
      />

      {/* AI Agent Floating Button */}
      <TouchableOpacity 
        onPress={() => navigation.navigate('AIChat')}
        className="absolute right-6 bg-indigo-600 w-16 h-16 rounded-full justify-center items-center shadow-lg border border-indigo-400"
        style={{ 
          shadowColor: '#4f46e5', 
          shadowOffset: { width: 0, height: 4 }, 
          shadowOpacity: 0.5, 
          shadowRadius: 8,
          bottom: insets.bottom > 0 ? insets.bottom + 16 : 24
        }}
      >
        <BotIcon size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

export default HomeScreen;
