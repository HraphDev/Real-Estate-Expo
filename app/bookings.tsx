// app/bookings.tsx
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  ScrollView,
  Alert,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import icons from '@/constants/icons';
import { useFavorites } from '@/lib/favorites-provider';
import { PropertyDocument } from '@/lib/appwrite';

const Bookings = () => {
  const { favorites, removeFromFavorites } = useFavorites();

  const handleDeleteFavorite = (property: PropertyDocument) => {
    Alert.alert(
      'Remove from Favorites',
      `Are you sure you want to remove "${property.name}" from your favorites?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            removeFromFavorites(property.$id);
          },
        },
      ]
    );
  };

  const handleViewProperty = (propertyId: string) => {
    router.push(`/properties/${propertyId}`);
  };

  const renderFavoriteItem = ({ item }: { item: PropertyDocument }) => (
    <TouchableOpacity 
      className="bg-white rounded-xl mb-3 shadow-sm border border-gray-100 overflow-hidden"
      onPress={() => handleViewProperty(item.$id)}
      activeOpacity={0.7}
    >
      <View className="flex-row">
        <Image 
          source={{ uri: item.image }} 
          className="w-28 h-28"
          resizeMode="cover"
        />
        <View className="flex-1 p-4">
          <View className="flex-row justify-between items-start mb-2">
            <View className="flex-1 mr-2">
              <Text className="font-rubik-bold text-base text-black-300" numberOfLines={1}>
                {item.name}
              </Text>
              <Text className="text-xs font-rubik text-black-100 mt-1" numberOfLines={1}>
                {item.address}
              </Text>
            </View>
            <View className="flex-row items-center bg-primary-100 px-2 py-1 rounded-full">
              <Image source={icons.star} className="size-3" />
              <Text className="text-xs font-rubik-bold text-primary-300 ml-1">
                {item.rating}
              </Text>
            </View>
          </View>
          
          <View className="flex-row justify-between items-center mt-2">
            <Text className="font-rubik-bold text-lg text-primary-300">
              ${item.price}
            </Text>
            <TouchableOpacity 
              className="bg-red-50 px-3 py-1.5 rounded-lg"
              onPress={(e) => {
                e.stopPropagation();
                handleDeleteFavorite(item);
              }}
            >
              <Text className="text-red-600 font-rubik-medium text-xs">Remove</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 bg-white border-b border-gray-100">
        <TouchableOpacity onPress={() => router.back()}>
          <Image source={icons.backArrow} className="size-6" />
        </TouchableOpacity>
        <Text className="text-xl font-rubik-bold">My Favorites</Text>
        <View className="size-6" />
      </View>

      {/* Content */}
      {favorites.length === 0 ? (
        <View className="flex-1 justify-center items-center px-6">
          <View className="bg-white rounded-3xl p-8 items-center shadow-sm">
            <View className="bg-red-50 rounded-full p-6 mb-4">
              <Image source={icons.heart} className="size-16" tintColor="#EF4444" />
            </View>
            <Text className="text-gray-900 font-rubik-bold text-xl mb-2">
              No Favorites Yet
            </Text>
            <Text className="text-gray-500 text-center font-rubik mb-6">
              Start adding properties to your favorites by tapping the heart icon
            </Text>
          

          </View>
        </View>
      ) : (
        <View className="flex-1 px-4 py-4">
          <View className="flex-row items-center justify-between mb-4 px-1">
            <Text className="font-rubik-bold text-gray-700">
              {favorites.length} Favorite{favorites.length !== 1 ? 's' : ''}
            </Text>
            <TouchableOpacity
              onPress={() => {
                Alert.alert(
                  'Clear All Favorites',
                  'Are you sure you want to remove all properties from your favorites?',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Clear All',
                      style: 'destructive',
                      onPress: () => {
                        favorites.forEach(fav => removeFromFavorites(fav.$id));
                      },
                    },
                  ]
                );
              }}
            >
              <Text className="text-red-600 font-rubik-medium text-sm">Clear All</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={favorites}
            renderItem={renderFavoriteItem}
            keyExtractor={(item) => item.$id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        </View>
      )}
    </SafeAreaView>
  );
};

export default Bookings;