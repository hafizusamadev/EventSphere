import React from 'react';
import { View, TextInput, Text } from 'react-native';

const Input = ({ label, error, touched, className = '', ...props }) => {
  return (
    <View className={`w-full my-2 ${className}`}>
      {label && <Text className="text-gray-300 font-medium mb-2 text-sm">{label}</Text>}
      <TextInput
        className={`bg-gray-800 text-white p-4 rounded-xl border ${error && touched ? 'border-red-500' : 'border-gray-700'} focus:border-blue-500`}
        placeholderTextColor="#9CA3AF"
        {...props}
      />
      {error && touched && <Text className="text-red-500 text-xs mt-1">{error}</Text>}
    </View>
  );
};

export default Input;
