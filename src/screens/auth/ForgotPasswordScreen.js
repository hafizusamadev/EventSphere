import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { resetPassword } from '../../services/authService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const ForgotPasswordScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleReset = async () => {
    if (!email) {
      setError('Please enter your email address');
      return;
    }
    setLoading(true);
    setError('');
    
    try {
      const { error: resetError } = await resetPassword(email);
      if (resetError) {
        setError(resetError.message);
      } else {
        Alert.alert(
          'Email Sent',
          'Please check your email for a password reset link.',
          [{ text: 'OK', onPress: () => navigation.navigate('UpdatePassword') }]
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
          onPress={() => navigation.goBack()}
          className="w-10 h-10 bg-gray-800 rounded-full justify-center items-center mb-6"
        >
          <ChevronLeft color="#fff" size={24} />
        </TouchableOpacity>

        <View className="mb-10">
          <Text className="text-white font-extrabold text-3xl mb-2">Reset Password</Text>
          <Text className="text-gray-400 text-base">Enter the email associated with your account to receive a reset link.</Text>
        </View>

        {error ? <Text className="text-red-500 mb-4 bg-red-500/10 p-3 rounded-lg border border-red-500/20">{error}</Text> : null}

        <Input 
          label="Email Address" 
          placeholder="Enter your email" 
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <View className="mt-6">
          <Button 
            title="Send Reset Link" 
            onPress={handleReset} 
            loading={loading}
          />
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ForgotPasswordScreen;
