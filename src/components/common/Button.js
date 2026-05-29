import React from 'react';
import { TouchableOpacity, Text, ActivityIndicator } from 'react-native';

const Button = ({ title, onPress, type = 'primary', loading = false, disabled = false, className = '' }) => {
  const baseStyle = "w-full py-4 rounded-xl flex-row justify-center items-center my-2 transition-all";
  const types = {
    primary: "bg-blue-600 active:bg-blue-700",
    secondary: "bg-gray-800 active:bg-gray-700",
    outline: "bg-transparent border-2 border-blue-600",
    danger: "bg-red-500 active:bg-red-600",
  };
  
  const textTypes = {
    primary: "text-white font-bold text-lg",
    secondary: "text-white font-bold text-lg",
    outline: "text-blue-600 font-bold text-lg",
    danger: "text-white font-bold text-lg",
  };

  return (
    <TouchableOpacity 
      onPress={onPress} 
      disabled={disabled || loading}
      className={`${baseStyle} ${types[type]} ${(disabled || loading) ? 'opacity-50' : 'opacity-100'} ${className}`}
    >
      {loading ? (
        <ActivityIndicator color={type === 'outline' ? '#2563EB' : '#FFFFFF'} />
      ) : (
        <Text className={textTypes[type]}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

export default Button;
