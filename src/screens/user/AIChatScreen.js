import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { Bot, CheckCircle2, ChevronLeft, Send, User } from 'lucide-react-native';
import { useEffect, useRef, useState, useCallback } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Text, TextInput, TouchableOpacity, View, Keyboard } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { supabase } from '../../services/supabaseClient';
import { useAuthStore } from '../../store/useAuthStore';

// --- REPLACE WITH YOUR OWN API KEY ---
const API_KEY = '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';
const MODEL = 'llama-3.3-70b-versatile'; // or Groq/xAI model name if using another provider

export default function AIChatScreen() {
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [eventContext, setEventContext] = useState(null);

  const { user } = useAuthStore();
  const navigation = useNavigation();
  const flatListRef = useRef(null);
  const insets = useSafeAreaInsets();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const showSubscription = Keyboard.addListener(
        Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow',
        () => {
          setKeyboardVisible(true);
          setTimeout(() => {
            flatListRef.current?.scrollToEnd({ animated: true });
          }, 80);
        }
      );
      const hideSubscription = Keyboard.addListener(
        Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide',
        () => setKeyboardVisible(false)
      );
      return () => {
        showSubscription.remove();
        hideSubscription.remove();
        setKeyboardVisible(false);
      };
    }, [])
  );

  // 1. Fetch Events & Bookings to build the Context
  useEffect(() => {
    const fetchContextData = async () => {
      try {
        // Get upcoming events
        const { data: events } = await supabase
          .from('events')
          .select('id, title, category, date, location, available_seats, price')
          .gte('date', new Date().toISOString())
          .gt('available_seats', 0);

        // Get user's past bookings
        const { data: bookings } = await supabase
          .from('bookings')
          .select('events(title, category)')
          .eq('user_id', user?.id);

        const pastBookings = (bookings || []).map(b => b.events).filter(Boolean);

        setEventContext({
          upcomingEvents: events || [],
          userHistory: pastBookings || []
        });
      } catch (err) {
        console.error("Error fetching context:", err);
      }
    };

    fetchContextData();
    loadChatHistory();
  }, [user]);

  // 2. Load past chat history from DB
  const loadChatHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });

      if (!error && data) {
        const formatted = data.map(m => ({
          id: m.id,
          text: m.message,
          isAi: m.role === 'assistant',
          timestamp: new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
        setMessages(formatted);
        setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 500);
      }
    } catch (err) {
      console.log('Error loading history', err);
    }
  };

  const saveMessageToDb = async (text, role) => {
    try {
      await supabase.from('chat_messages').insert([{ user_id: user.id, role, message: text }]);
    } catch (err) { }
  };

  // 3. Handle sending message directly to AI API
  const handleSend = async () => {
    if (!inputMessage.trim() || isTyping) return;

    const userText = inputMessage;
    setInputMessage('');

    const newUserMsg = {
      id: Date.now().toString(),
      text: userText,
      isAi: false,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newUserMsg]);
    setIsTyping(true);
    await saveMessageToDb(userText, 'user');

    // Build the system prompt with live context
    const systemPrompt = `You are a professional AI Event Assistant.
STRICT RULES:
- Only use provided event data. Do not hallucinate.
- If user wants to book, return ONLY JSON: {"book_event_id": "<event_id>"}
- Otherwise, answer naturally.

Available Events: ${JSON.stringify(eventContext?.upcomingEvents || [])}
User Booking History: ${JSON.stringify(eventContext?.userHistory || [])}`;

    try {
      // --- OPENROUTER API CALL ---
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://eventsphere.com', // Optional but recommended by OpenRouter
          'X-Title': 'EventSphere AI', // Optional but recommended
        },
        body: JSON.stringify({
          model: MODEL,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userText }
          ],
          temperature: 0.7
        })
      });

      const data = await response.json();

      let aiResponse = "Sorry, I couldn't process that.";
      if (data.choices && data.choices[0].message) {
        aiResponse = data.choices[0].message.content;
      } else if (data.error) {
        console.error("OpenRouter Error:", data.error);
        aiResponse = "Error from AI provider: " + (data.error.message || "Unknown error");
      }

      const aiMsgId = (Date.now() + 1).toString();
      setMessages(prev => [...prev, {
        id: aiMsgId,
        text: aiResponse,
        isAi: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);

      await saveMessageToDb(aiResponse, 'assistant');

    } catch (error) {
      console.log('Chat error:', error);
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: 'Connection error. Please check your API Key.',
        isAi: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setIsTyping(false);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  const handleBookEvent = async (eventId) => {
    try {
      const { error } = await supabase.from('bookings').insert([
        { user_id: user.id, event_id: eventId, status: 'confirmed' }
      ]);
      if (error) throw error;

      // Add success message
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        text: '✅ Successfully booked! You can view it in your bookings.',
        isAi: true,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } catch (error) {
      console.error(error);
      alert('Failed to book the event.');
    }
  };

  const renderMessage = ({ item }) => {
    let content = item.text;
    let bookEventId = null;

    if (item.isAi) {
      try {
        const json = JSON.parse(item.text);
        if (json.book_event_id) {
          bookEventId = json.book_event_id;
          content = "I found a matching event. Do you want me to book it for you?";
        }
      } catch (e) {
        // Not JSON, just normal text
      }
    }

    return (
      <View className={`flex-row w-full mb-4 ${item.isAi ? 'justify-start' : 'justify-end'}`}>
        {item.isAi && (
          <View className="w-8 h-8 rounded-full bg-indigo-100 items-center justify-center mr-2 mt-1">
            <Bot size={18} color="#4f46e5" />
          </View>
        )}
        <View className={`max-w-[75%] rounded-2xl px-4 py-3 shadow-sm ${item.isAi ? 'bg-white rounded-tl-none' : 'bg-indigo-600 rounded-tr-none'}`}>
          <Text className={`text-[15px] leading-6 ${item.isAi ? 'text-gray-800' : 'text-white'}`}>
            {content}
          </Text>

          {bookEventId && (
            <TouchableOpacity
              onPress={() => handleBookEvent(bookEventId)}
              className="mt-3 bg-indigo-50 flex-row items-center justify-center py-2 px-4 rounded-xl border border-indigo-100"
            >
              <CheckCircle2 size={16} color="#4f46e5" />
              <Text className="text-indigo-600 font-semibold ml-2">Confirm Booking</Text>
            </TouchableOpacity>
          )}

          <Text className={`text-[10px] mt-1 text-right ${item.isAi ? 'text-gray-400' : 'text-indigo-200'}`}>
            {item.timestamp}
          </Text>
        </View>
        {!item.isAi && (
          <View className="w-8 h-8 rounded-full bg-indigo-600 items-center justify-center ml-2 mt-1">
            <User size={18} color="#ffffff" />
          </View>
        )}
      </View>
    );
  };

  return (
    <View className="flex-1 bg-gray-50" style={{ paddingTop: insets.top }}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === 'ios' ? insets.top : 0}
      >
        <View className="bg-white px-4 py-3 flex-row items-center border-b border-gray-100 shadow-sm">
          <TouchableOpacity onPress={() => navigation.goBack()} className="mr-3 p-1">
            <ChevronLeft size={24} color="#1f2937" />
          </TouchableOpacity>
          <View className="flex-1">
            <Text className="text-lg font-bold text-gray-900">AI Concierge</Text>
            <Text className="text-xs text-green-500 font-medium">Online</Text>
          </View>
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={item => item.id}
          renderItem={renderMessage}
          contentContainerStyle={{ padding: 16, paddingBottom: 20 }}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        />

        {isTyping && (
          <View className="px-4 pb-2 flex-row items-center">
            <View className="flex-row space-x-1 mr-2">
              <View className="w-2 h-2 rounded-full bg-indigo-400" />
              <View className="w-2 h-2 rounded-full bg-indigo-400" />
              <View className="w-2 h-2 rounded-full bg-indigo-400" />
            </View>
            <Text className="text-gray-400 text-xs italic">AI is typing...</Text>
          </View>
        )}

        <View 
          className="bg-white p-3 border-t border-gray-100"
          style={{ paddingBottom: keyboardVisible ? 12 : Math.max(insets.bottom, 12) }}
        >
          <View className="flex-row items-center bg-gray-50 rounded-full border border-gray-200 px-4 py-1">
            <TextInput
              className="flex-1 h-10"
              style={{ color: '#000000' }}
              placeholder="Ask about events, recommendations..."
              placeholderTextColor="#808080"
              selectionColor="#4f46e5"
              value={inputMessage}
              onChangeText={setInputMessage}
              multiline
              maxLength={500}
            />
            <TouchableOpacity
              onPress={handleSend}
              disabled={!inputMessage.trim() || isTyping}
              className={`w-10 h-10 rounded-full items-center justify-center ${inputMessage.trim() ? 'bg-indigo-600' : 'bg-gray-300'}`}
            >
              <Send size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
