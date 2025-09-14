import React, { useState } from 'react';
import { View, TextInput, TouchableOpacity } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

const SearchHeader = ({ onSearch, onFilter }) => {
  const [searchQuery, setSearchQuery] = useState('');

  const handleSearch = (query) => {
    setSearchQuery(query);
    onSearch?.(query);
  };

  return (
    <View className="flex-row items-center bg-gray-100 rounded-3xl px-4 py-4 mx-4 mb-4">
      <Icon name="search" size={24} color="#9ca3af" />
      <TextInput
        value={searchQuery}
        onChangeText={handleSearch}
        placeholder="Search for products..."
        className="flex-1 ml-3 text-gray-800 text-base"
        placeholderTextColor="#9ca3af"
      />
      <TouchableOpacity 
        onPress={onFilter}
        className="bg-indigo-500 p-3 rounded-2xl ml-2"
      >
        <Icon name="tune" size={20} color="white" />
      </TouchableOpacity>
    </View>
  );
};

export default SearchHeader;