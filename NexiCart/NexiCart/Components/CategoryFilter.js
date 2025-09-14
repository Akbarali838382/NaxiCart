import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useProductStore } from '../Stores/ProductStore';

const CategoryFilter = ({ navigation }) => {
  const {
    categories,
    selectedCategory,
    setSelectedCategory,
    fetchCategories,
    isLoading,
    error,
  } = useProductStore();

  // Fetch categories on component mount
  useEffect(() => {
    if (categories.length === 0) {
      fetchCategories();
    }
  }, []);

  // ✅ Handle category selection
  const handleCategorySelect = (category) => {
    const categoryName = category.category || category.name || category;
    console.log("Category selected:", categoryName); // ✅ Debug log
    setSelectedCategory(categoryName);
  };

  // Render category item
  const renderCategoryItem = ({ item }) => {
    const categoryName = item.category || item.name || item;
    const isSelected = selectedCategory === categoryName;

    return (
      <TouchableOpacity
        onPress={() => handleCategorySelect(item)}
        className={`mr-3 px-4 py-3 rounded-2xl border-2 ${
          isSelected
            ? 'bg-indigo-500 border-indigo-500'
            : 'bg-white border-gray-200'
        }`}
        style={{
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          elevation: 3,
        }}
      >
        <Text
          className={`font-semibold ${
            isSelected ? 'text-white' : 'text-gray-700'
          }`}
        >
          {categoryName}
        </Text>
      </TouchableOpacity>
    );
  };

  // Loading state
  if (isLoading) {
    return (
      <View className="px-4 py-4">
        <View className="flex-row items-center">
          <ActivityIndicator size="small" color="#6366f1" />
          <Text className="ml-2 text-gray-500">Loading categories...</Text>
        </View>
      </View>
    );
  }

  // Error state
  if (error) {
    return (
      <View className="px-4 py-4">
        <View className="bg-red-50 p-3 rounded-lg flex-row items-center">
          <Icon name="error-outline" size={20} color="#ef4444" />
          <Text className="ml-2 text-red-600 flex-1">{error}</Text>
          <TouchableOpacity onPress={fetchCategories}>
            <Text className="text-indigo-500 font-semibold">Retry</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View className="px-4 py-4">
      <Text className="text-lg font-bold text-gray-800 mb-3">Categories</Text>
      
      {categories.length === 0 ? (
        <View className="py-4">
          <Text className="text-gray-500 text-center">No categories available</Text>
        </View>
      ) : (
        <FlatList
          data={categories}
          renderItem={renderCategoryItem}
          keyExtractor={(item) => item._id?.toString() || item.category || item.name}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 10 }}
        />
      )}
    </View>
  );
};

export default CategoryFilter;