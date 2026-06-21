import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight, CalendarDays, Flame, MapPin, Star, Users } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Image, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  Easing,
  FadeInDown,
  FadeInRight,
  FadeInUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming
} from 'react-native-reanimated';
import { useAuthStore } from '../store/useAuthStore';
import { useEventStore } from '../store/useEventStore';

const AnimatedCounter = ({ value }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = parseInt(value, 10);
    if (start === end) return;

    let totalDuration = 1000;
    let incrementTime = (totalDuration / end);

    let timer = setInterval(() => {
      start += 1;
      setDisplayValue(start);
      if (start === end) clearInterval(timer);
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value]);

  return <Text className="text-white text-2xl font-bold">{displayValue}{value > 10 ? '+' : ''}</Text>;
};

const StatCard = ({ icon: Icon, title, value, delay }) => (
  <Animated.View
    entering={FadeInRight.delay(delay).springify()}
    className="mr-4"
  >
    <View className="bg-gray-800/80 rounded-2xl p-4 w-36 border border-gray-700/50">
      <View className="flex-row items-center justify-between mb-3">
        <View className="p-2 bg-gray-700/50 rounded-lg">
          <Icon size={20} color="#60A5FA" />
        </View>
      </View>
      <AnimatedCounter value={value} />
      <Text className="text-gray-400 text-sm mt-1">{title}</Text>
    </View>
  </Animated.View>
);

const HeroSection = ({ onExplorePress }) => {
  const navigation = useNavigation();
  const user = useAuthStore(state => state.user);
  const { events } = useEventStore();

  const [greeting, setGreeting] = useState('Welcome Back');

  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setGreeting('Good Morning');
    else if (hour < 18) setGreeting('Good Afternoon');
    else setGreeting('Good Evening');
  }, []);

  // Simple floating animation for an illustration or element
  const translateY = useSharedValue(0);
  useEffect(() => {
    translateY.value = withRepeat(
      withSequence(
        withTiming(-5, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(5, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1, // Infinite
      true // Reverse
    );
  }, [translateY]);

  const floatingStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }]
    };
  });

  // Calculate statistics from events
  const totalEvents = events?.length || 0;
  const featuredEventsCount = events?.filter(e => e.isFeatured)?.length || 5;
  const trendingEventsCount = totalEvents > 10 ? 10 : totalEvents;
  const nearbyEventsCount = Math.floor(totalEvents / 2) || 0;

  // Find a featured event
  const featuredEvent = events?.find(e => e.isFeatured) || events?.[0];

  return (
    <View className="pb-6">
      {/* Greeting Area (Simplified since Header has Avatar/Notifications) */}
      <Animated.View entering={FadeInDown.delay(100).springify()} className="px-6 pt-2 pb-4">
        <Text className="text-gray-400 text-sm font-medium uppercase tracking-wider mb-1">
          {greeting}, {user?.user_metadata?.name?.split(' ')[0] || 'User'}
        </Text>
        <Text className="text-white text-2xl font-bold tracking-tight">
          Discover Amazing Events Near You
        </Text>
      </Animated.View>

      {/* Premium Hero Banner */}
      <Animated.View entering={FadeInUp.delay(200).springify()} className="px-6 mb-8">
        <View className="rounded-[28px] overflow-hidden shadow-2xl" style={{ shadowColor: '#3B82F6', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.3, shadowRadius: 20 }}>
          <LinearGradient
            colors={['#1E3A8A', '#312E81', '#111827']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            className="p-6"
          >
            {/* Glassmorphism Effect via BlurView */}
            <View className="absolute inset-0 bg-white/5" />

            <View className="flex-row justify-between items-start mb-6">
              <View className="flex-1 pr-4">
                <Text className="text-white text-3xl font-extrabold mb-2 leading-tight">
                  Events That <Text className="text-blue-400">Matter</Text>
                </Text>
                <Text className="text-gray-300 text-sm leading-relaxed mb-6">
                  Join conferences, hackathons, and exclusive meetups happening right now.
                </Text>
              </View>

              <Animated.View style={floatingStyle} className="bg-white/10 p-4 rounded-2xl">
                <Star size={32} color="#FBBF24" fill="#FBBF24" />
              </Animated.View>
            </View>

            <View className="flex-row space-x-3">
              <TouchableOpacity
                className="flex-1 bg-blue-500 flex-row justify-center items-center py-3 rounded-xl shadow-lg"
                onPress={onExplorePress}
              >
                <Text className="text-white font-bold text-base mr-2">Explore</Text>
                <ArrowRight size={18} color="#fff" />
              </TouchableOpacity>

              {/* <TouchableOpacity 
                className="flex-1 bg-white/10 border border-white/20 flex-row justify-center items-center py-3 rounded-xl"
                // Assuming there's a CreateEvent screen, otherwise maybe AI Chat
                onPress={() => navigation.navigate('CreateEvent')} 
              >
                <Plus size={18} color="#fff" className="mr-2" />
                <Text className="text-white font-semibold">Create</Text>
              </TouchableOpacity> */}
            </View>
          </LinearGradient>
        </View>
      </Animated.View>

      {/* Quick Statistics Cards */}
      <View className="mb-8">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 24 }}
        >
          <StatCard icon={CalendarDays} title="Total Events" value={totalEvents} delay={300} />
          <StatCard icon={MapPin} title="Nearby Events" value={nearbyEventsCount} delay={400} />
          <StatCard icon={Star} title="Featured" value={featuredEventsCount} delay={500} />
          <StatCard icon={Flame} title="Trending" value={trendingEventsCount} delay={600} />
        </ScrollView>
      </View>

      {/* Featured Event Spotlight */}
      {featuredEvent && (
        <Animated.View entering={FadeInUp.delay(700).springify()} className="px-6 mb-4">
          <View className="flex-row justify-between items-end mb-4">
            <Text className="text-white text-xl font-bold">Featured This Week</Text>
            <TouchableOpacity>
              <Text className="text-blue-400 text-sm font-medium">See all</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => navigation.navigate('EventDetail', { event: featuredEvent })}
            className="rounded-3xl overflow-hidden bg-gray-800 border border-gray-700"
          >
            <Image
              source={{ uri: featuredEvent.imageUrl || 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?q=80&w=2000&auto=format&fit=crop' }}
              className="w-full h-48"
              resizeMode="cover"
            />
            <LinearGradient
              colors={['transparent', 'rgba(17,24,39,0.8)', '#111827']}
              className="absolute inset-0 top-1/2 justify-end p-5"
            >
              <View className="flex-row justify-between items-center">
                <View className="flex-1">
                  <View className="flex-row items-center space-x-2 mb-2">
                    <View className="bg-blue-500/20 px-2 py-1 rounded-md border border-blue-500/30">
                      <Text className="text-blue-400 text-xs font-bold">{new Date(featuredEvent.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</Text>
                    </View>
                    {featuredEvent.location && (
                      <View className="flex-row items-center">
                        <MapPin size={12} color="#9CA3AF" />
                        <Text className="text-gray-400 text-xs ml-1" numberOfLines={1}>{featuredEvent.location}</Text>
                      </View>
                    )}
                  </View>
                  <Text className="text-white text-lg font-bold mb-1" numberOfLines={1}>{featuredEvent.title}</Text>
                  <View className="flex-row items-center mt-1">
                    <Users size={14} color="#9CA3AF" />
                    <Text className="text-gray-400 text-xs ml-1">{featuredEvent.attendees || '150+'} attending</Text>
                  </View>
                </View>

                <View className="bg-white px-4 py-2 rounded-full shadow-lg">
                  <Text className="text-gray-900 font-bold text-sm">Trending Events</Text>
                </View>
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
};

export default HeroSection;
