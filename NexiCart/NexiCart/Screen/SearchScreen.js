
// screens/SearchScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  SafeAreaView,
  FlatList,
  TextInput,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useProductStore } from '../Stores/ProductStore';
import ProductCard from '../Components/ProductCard';

const SearchScreen = ({ navigation }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState([
    'Wireless Headphones',
    'Smart Watch',
    'Coffee Maker',
    'Gaming Laptop',
  ]);
  
  const { products, isLoading } = useProductStore();

  const searchResults = React.useMemo(() => {
    if (!searchQuery.trim()) return [];
    
    return products.filter(product =>
  (product.name?.toLowerCase()?.includes(searchQuery.toLowerCase())) ||
  (typeof product.category === "string"
    ? product.category.toLowerCase().includes(searchQuery.toLowerCase())
    : product.category?.name?.toLowerCase().includes(searchQuery.toLowerCase())
  ) ||
  (product.description?.toLowerCase()?.includes(searchQuery.toLowerCase()))
);

  }, [searchQuery, products]);

  const addToRecentSearches = (query) => {
    if (query.trim() && !recentSearches.includes(query)) {
      setRecentSearches(prev => [query, ...prev.slice(0, 4)]);
    }
  };
  

  const handleSearch = (query) => {
    setSearchQuery(query);
    if (query.trim()) {
      addToRecentSearches(query.trim());
    }
  };

  const renderProduct = ({ item }) => (
    <View style={{ width: '48%', marginBottom: 16 }}>
      <ProductCard 
        product={item}
        onPress={() => navigation.navigate('ProductDetail', { product: item })}
      />
    </View>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="bg-white px-4 py-4 shadow-sm">
        <Text className="text-2xl font-bold text-gray-800 mb-4">
          Search Products
        </Text>
        
        {/* Search Input */}
        <View className="flex-row items-center bg-gray-100 rounded-2xl px-4 py-4">
          <Icon name="search" size={24} color="#9ca3af" />
          <TextInput
            value={searchQuery}
            onChangeText={handleSearch}
            placeholder="Search for anything..."
            className="flex-1 ml-3 text-gray-800 text-base"
            placeholderTextColor="#9ca3af"
            autoFocus
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <Icon name="close" size={24} color="#9ca3af" />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Content */}
      {searchQuery.trim() === '' ? (
        // Recent Searches
        <View className="px-4 py-6">
          <Text className="text-xl font-bold text-gray-800 mb-4">
            Recent Searches
          </Text>
          <View className="flex-wrap flex-row">
            {recentSearches.map((search, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setSearchQuery(search)}
                className="bg-white px-4 py-3 rounded-2xl mr-3 mb-3 shadow-sm"
              >
                <Text className="text-gray-700 font-medium">{search}</Text>
              </TouchableOpacity>
            ))}
          </View>
          
          {/* Popular Categories */}
          <Text className="text-xl font-bold text-gray-800 mb-4 mt-8">
            Popular Categories
          </Text>
          <View className="space-y-3">
            {['Electronics', 'Appliances', 'Fashion', 'Books'].map((category, index) => (
              <TouchableOpacity
                key={index}
                onPress={() => setSearchQuery(category)}
                className="bg-white p-4 rounded-2xl flex-row items-center shadow-sm"
              >
                <Icon name="category" size={24} color="#6366f1" />
                <Text className="flex-1 ml-3 text-gray-800 font-medium text-lg">
                  {category}
                </Text>
                <Icon name="chevron-right" size={24} color="#9ca3af" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      ) : (
        // Search Results
        <View className="flex-1">
          <View className="px-4 py-4">
            <Text className="text-lg font-semibold text-gray-800">
              {searchResults.length} results for "{searchQuery}"
            </Text>
          </View>
          
          {searchResults.length === 0 ? (
            <View className="flex-1 items-center justify-center px-4">
              <Icon name="search-off" size={80} color="#9ca3af" />
              <Text className="text-xl font-bold text-gray-800 mb-2 mt-4">
                No results found
              </Text>
              <Text className="text-gray-600 text-center">
                Try searching with different keywords or check your spelling
              </Text>
            </View>
          ) : (
            <FlatList
              data={searchResults}
              renderItem={renderProduct}
              keyExtractor={item => item.id?.toString()}
              numColumns={2}
              contentContainerStyle={{
                paddingHorizontal: 16,
                paddingBottom: 100,
              }}
              showsVerticalScrollIndicator={false}
            />
          )}
        </View>
      )}
    </SafeAreaView>
  );
};

export default SearchScreen;
