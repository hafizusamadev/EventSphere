import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, Platform, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Picker } from '@react-native-picker/picker';
import * as ImagePicker from 'expo-image-picker';
import { Camera } from 'lucide-react-native';
import { decode } from 'base64-arraybuffer';

import { supabase } from '../../services/supabaseClient';
import { updateEvent, getEvents } from '../../services/eventService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { useAuthStore } from '../../store/useAuthStore';

// Default predefined categories
const DEFAULT_CATEGORIES = ['Tech Workshops', 'Hackathons', 'College Events', 'Birthday Events', 'Conferences', 'Social Gatherings'];

const EditEvent = ({ route, navigation }) => {
  const { event } = route.params;
  const user = useAuthStore(state => state.user);
  
  const [formData, setFormData] = useState({
    title: event.title || '', 
    description: event.description || '', 
    category: event.category || 'Tech Workshops', 
    date: event.date ? new Date(event.date) : new Date(), 
    location: event.location || '', 
    website: event.website || '', 
    price: event.price !== undefined ? event.price.toString() : '0', 
    available_seats: event.available_seats !== undefined ? event.available_seats.toString() : '100', 
    image_url: event.image_url || ''
  });
  
  const [loading, setLoading] = useState(false);
  const [imgUploading, setImgUploading] = useState(false);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  
  const [showDatePicker, setShowDatePicker] = useState(Platform.OS === 'ios');
  const [showTimePicker, setShowTimePicker] = useState(false);

  useEffect(() => {
    // Extract unique categories from existing events to populate dynamic dropdown
    const fetchCategories = async () => {
      const { data } = await getEvents();
      if (data && data.length > 0) {
        const uniqueCategories = [...new Set(data.map(e => e.category))];
        const merged = [...new Set([...uniqueCategories, ...DEFAULT_CATEGORIES, event.category])].filter(Boolean);
        setCategories(merged);
      }
    };
    fetchCategories();
  }, []);

  const handleUpdate = async () => {
    if (!formData.title || !formData.location) {
      alert("Title and Location are required.");
      return;
    }

    setLoading(true);
    const eventPayload = {
      ...formData,
      price: parseFloat(formData.price || 0),
      available_seats: parseInt(formData.available_seats || 0, 10),
      date: formData.date.toISOString()
    };

    const { error } = await updateEvent(event.id, eventPayload);
    setLoading(false);
    
    if (error) {
      alert(error.message);
    } else {
      alert('Event Updated Successfully!');
      navigation.goBack();
    }
  };

  const pickImage = async () => {
    try {
      setImgUploading(true);
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [16, 9],
        quality: 0.6,
        base64: true,
      });

      if (result.canceled || !result.assets || result.assets.length === 0) {
        setImgUploading(false);
        return;
      }

      const imgAsset = result.assets[0];
      const filePath = `${user?.id || 'admin'}/${Date.now()}.jpg`;

      const { data, error: uploadError } = await supabase.storage
        .from('event_images')
        .upload(filePath, decode(imgAsset.base64), { 
          contentType: 'image/jpeg',
          upsert: true 
        });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('event_images')
        .getPublicUrl(filePath);

      setFormData({ ...formData, image_url: publicUrl });

    } catch (error) {
      alert('Upload Error: ' + error.message);
    } finally {
      setImgUploading(false);
    }
  };

  const onDateChange = (event, selectedDate) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (selectedDate) {
      const current = new Date(formData.date);
      selectedDate.setHours(current.getHours());
      selectedDate.setMinutes(current.getMinutes());
      setFormData({ ...formData, date: selectedDate });
    }
  };
  
  const onTimeChange = (event, selectedTime) => {
    if (Platform.OS === 'android') setShowTimePicker(false);
    if (selectedTime) {
      const newDate = new Date(formData.date);
      newDate.setHours(selectedTime.getHours());
      newDate.setMinutes(selectedTime.getMinutes());
      setFormData({ ...formData, date: newDate });
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-900 border-t border-gray-800">
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <Text className="text-white text-2xl font-bold mb-6">Edit Event</Text>
        
        <Input label="Event Title" placeholder="E.g., Global React Conference" value={formData.title} onChangeText={(text) => setFormData({...formData, title: text})} />
        <Input label="Description" placeholder="Detailed event description" multiline numberOfLines={4} value={formData.description} onChangeText={(text) => setFormData({...formData, description: text})} />
        
        {/* Category Dropdown */}
        <View className="mb-4">
          <Text className="text-gray-400 text-xs mb-1 uppercase tracking-wider font-semibold">Category</Text>
          <View className="bg-gray-800 border-2 border-gray-700 rounded-xl overflow-hidden">
            <Picker
              selectedValue={formData.category}
              onValueChange={(itemValue) => setFormData({...formData, category: itemValue})}
              style={{ color: '#fff' }}
              dropdownIconColor="#fff"
            >
              {categories.map((cat, index) => (
                <Picker.Item key={index} label={cat} value={cat} style={{ backgroundColor: '#1F2937', color: '#fff' }} />
              ))}
            </Picker>
          </View>
        </View>

        {/* Date / Time Pickers */}
        <View className="mb-6 flex-row space-x-4">
          <View className="flex-1">
             <Text className="text-gray-400 text-xs mb-2 uppercase tracking-wider font-semibold">Event Date</Text>
             {Platform.OS === 'android' ? (
                <Button title={formData.date.toLocaleDateString()} type="secondary" onPress={() => setShowDatePicker(true)} />
             ) : null}
             {(showDatePicker || Platform.OS === 'ios') && (
               <View className="bg-gray-800 rounded-lg self-start">
                 <DateTimePicker
                   value={formData.date}
                   mode="date"
                   display="default"
                   themeVariant="dark"
                   onChange={onDateChange}
                 />
               </View>
             )}
          </View>

          <View className="flex-1">
             <Text className="text-gray-400 text-xs mb-2 uppercase tracking-wider font-semibold">Time</Text>
             {Platform.OS === 'android' ? (
                <Button title={formData.date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} type="secondary" onPress={() => setShowTimePicker(true)} />
             ) : null}
             {(showTimePicker || Platform.OS === 'ios') && (
               <View className="bg-gray-800 rounded-lg self-start">
                 <DateTimePicker
                   value={formData.date}
                   mode="time"
                   display="default"
                   themeVariant="dark"
                   onChange={onTimeChange}
                 />
               </View>
             )}
          </View>
        </View>
        
        <Input label="Location" placeholder="Online or Physical Address" value={formData.location} onChangeText={(text) => setFormData({...formData, location: text})} />
        <Input label="Website URL (Optional)" placeholder="https://example.com" value={formData.website} onChangeText={(text) => setFormData({...formData, website: text})} keyboardType="url" autoCapitalize="none" />
        
        <View className="flex-row justify-between space-x-4">
          <View className="flex-1">
            <Input label="Price ($)" placeholder="0.00" keyboardType="numeric" value={formData.price} onChangeText={(text) => setFormData({...formData, price: text})} />
          </View>
          <View className="flex-1">
            <Input label="Available Seats" placeholder="100" keyboardType="numeric" value={formData.available_seats} onChangeText={(text) => setFormData({...formData, available_seats: text})} />
          </View>
        </View>
        
        <View className="mb-6 mt-2">
          <Text className="text-gray-400 text-xs mb-2 uppercase tracking-wider font-semibold">Promotional Image</Text>
          <TouchableOpacity 
            onPress={pickImage} 
            className="w-full h-40 bg-gray-800 rounded-xl justify-center items-center border-2 border-dashed border-gray-700 overflow-hidden"
          >
             {formData.image_url ? (
               <Image source={{ uri: formData.image_url }} className="w-full h-full object-cover opacity-80" />
             ) : imgUploading ? (
               <ActivityIndicator color="#3B82F6" />
             ) : (
               <>
                 <Camera color="#9CA3AF" size={32} />
                 <Text className="text-gray-400 mt-2 font-medium">Tap to Upload Image</Text>
               </>
             )}
          </TouchableOpacity>
        </View>

        <View className="mt-4 mb-8">
          <Button title="Save Changes" onPress={handleUpdate} loading={loading} />
          <Button title="Cancel" type="secondary" onPress={() => navigation.goBack()} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default EditEvent;
