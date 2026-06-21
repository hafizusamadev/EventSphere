import React, { useState } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { signUp } from '../../services/authService';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';

const RegisterScreen = ({ navigation }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async () => {
    if (!name || !email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setLoading(true);
    setError('');
    
    // Defaulting to 'user' role
    const { error: signUpError } = await signUp(email, password, name, 'user');
    if (signUpError) {
      setError(signUpError.message);
    } else {
      // Typically user will have to confirm email if supabase requires it, 
      // but if disabled they log in immediately or we nav to login.
      navigation.navigate('Login');
    }
    setLoading(false);
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-900">
      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 40 }}>
          <View className="mb-10 items-center">
            <Text className="text-blue-500 font-extrabold text-4xl mb-2 tracking-tighter">EventSphere</Text>
            <Text className="text-gray-400 text-lg text-center">Create a new account</Text>
          </View>

          {error ? <Text className="text-red-500 text-center mb-4 bg-red-500/10 p-3 rounded-lg border border-red-500/20">{error}</Text> : null}

          <Input 
            label="Full Name" 
            placeholder="John Doe" 
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />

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
            placeholder="Create a strong password" 
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <View className="mt-6">
            <Button 
              title="Sign Up" 
              onPress={handleRegister} 
              loading={loading}
            />
          </View>

          <View className="flex-row justify-center mt-8">
            <Text className="text-gray-400">Already have an account? </Text>
            <Text 
              className="text-blue-500 font-bold" 
              onPress={() => navigation.navigate('Login')}
            >
              Sign In
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default RegisterScreen;
