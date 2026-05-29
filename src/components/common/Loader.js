import React from 'react';
import { View, ActivityIndicator } from 'react-native';

const Loader = ({ fullScreen = false }) => {
  const containerStyle = fullScreen 
    ? "flex-1 justify-center items-center bg-gray-900" 
    : "justify-center items-center py-4";

  return (
    <View className={containerStyle}>
      <ActivityIndicator size="large" color="#3B82F6" />
    </View>
  );
};

export default Loader;
