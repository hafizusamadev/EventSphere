import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { updatePassword } from '../../services/authService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const UpdatePasswordScreen = ({ navigation }) => {
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpdate = async () => {
    if (!newPassword || newPassword.length < 6) {
      setError('Password must be at least 6 characters long');
      return;
    }
    setLoading(true);
    setError('');
    
    try {
      const { error: updateError } = await updatePassword(newPassword);
      if (updateError) {
        setError(updateError.message);
      } else {
        Alert.alert(
          'Password Updated',
          'Your password has been successfully reset. Please log in.',
          [{ text: 'OK', onPress: () => navigation.navigate('Login') }]
        );
      }
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-900">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 px-6 pt-6"
      >
        <TouchableOpacity 
          onPress={() => navigation.navigate('Login')}
          className="w-10 h-10 bg-gray-800 rounded-full justify-center items-center mb-6"
        >
          <ChevronLeft color="#fff" size={24} />
        </TouchableOpacity>

        <View className="mb-10">
          <Text className="text-white font-extrabold text-3xl mb-2">New Password</Text>
          <Text className="text-gray-400 text-base">Please enter your new password below.</Text>
        </View>

        {error ? <Text className="text-red-500 mb-4 bg-red-500/10 p-3 rounded-lg border border-red-500/20">{error}</Text> : null}

        <Input 
          label="New Password" 
          placeholder="Enter new password" 
          value={newPassword}
          onChangeText={setNewPassword}
          secureTextEntry
        />

        <View className="mt-6">
          <Button 
            title="Update Password" 
            onPress={handleUpdate} 
            loading={loading}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default UpdatePasswordScreen;
