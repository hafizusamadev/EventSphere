import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signIn } from '../../services/authService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const LoginScreen = ({ navigation }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async () => {
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    
    const { error: signInError } = await signIn(email, password);
    if (signInError) {
      setError(signInError.message);
    }
    // Auth context/store will handle navigation based on user session change
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-900">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1 justify-center px-6"
      >
        <View className="mb-10 items-center">
          <Text className="text-blue-500 font-extrabold text-4xl mb-2 tracking-tighter">EventSphere</Text>
          <Text className="text-gray-400 text-lg">Welcome back! Sign in to continue.</Text>
        </View>

        {error ? <Text className="text-red-500 text-center mb-4 bg-red-500/10 p-3 rounded-lg border border-red-500/20">{error}</Text> : null}

        <Input 
          label="Email Address" 
          placeholder="Enter your email" 
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Input 
          label="Password" 
          placeholder="Enter your password" 
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <View className="mt-6">
          <Button 
            title="Sign In" 
            onPress={handleLogin} 
            loading={loading}
          />
        </View>

        <TouchableOpacity 
          className="mt-4 items-center" 
          onPress={() => navigation.navigate('ForgotPassword')}
        >
          <Text className="text-gray-400 font-medium">Forgot Password?</Text>
        </TouchableOpacity>

        <View className="flex-row justify-center mt-8">
          <Text className="text-gray-400">Don't have an account? </Text>
          <Text 
            className="text-blue-500 font-bold" 
            onPress={() => navigation.navigate('Register')}
          >
            Sign Up
          </Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default LoginScreen;
