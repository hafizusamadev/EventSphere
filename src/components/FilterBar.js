import React from 'react';
import { ScrollView, TouchableOpacity, Text, View } from 'react-native';

const categories = ['All', 'Tech Workshops', 'Hackathons', 'Conferences', 'Social Gatherings', 'Birthday Events'];

const FilterBar = ({ selectedCategory, onSelectCategory }) => {
  return (
    <View className="py-2">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} className="px-4">
        {categories.map((category) => (
          <TouchableOpacity
            key={category}
            onPress={() => onSelectCategory(category)}
            className={`px-5 py-2 rounded-full mr-3 border ${
              selectedCategory === category 
                ? 'bg-blue-600 border-blue-600' 
                : 'bg-gray-800 border-gray-700'
            }`}
          >
            <Text 
              className={`font-semibold text-sm ${
                selectedCategory === category ? 'text-white' : 'text-gray-300'
              }`}
            >
              {category}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
};

export default FilterBar;
