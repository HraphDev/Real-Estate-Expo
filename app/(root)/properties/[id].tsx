import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Alert,
  Dimensions,
  Linking,
} from "react-native";
import { useState, useEffect } from "react";
import { router, useLocalSearchParams } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons, FontAwesome, MaterialIcons, MaterialCommunityIcons } from "@expo/vector-icons";

import icons from "@/constants/icons";
import { getPropertyById, getProperties } from "@/lib/appwrite";
import { useAppwrite } from "@/lib/useAppwrite";
import { Card } from "@/components/Cards";
import { PropertyDocument } from "@/lib/appwrite";
import { useFavorites } from "@/lib/favorites-provider";

const { width } = Dimensions.get('window');

const PropertyDetails = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [relatedProperties, setRelatedProperties] = useState<PropertyDocument[]>([]);
  const { toggleFavorite, isFavorite } = useFavorites();

  const {
    data: property,
    loading,
    error,
    refetch,
  } = useAppwrite({
    fn: getPropertyById,
    params: { id },
  });

  const {
    data: allProperties,
  } = useAppwrite({
    fn: getProperties,
  });

  useEffect(() => {
    if (id) {
      refetch({ id });
    }
  }, [id]);

  useEffect(() => {
    if (allProperties && property) {
      const related = allProperties
        .filter(p => {
          if (p.$id === id) return false;
          const sameType = p.type === property.type;
          const similarPrice = Math.abs(p.price - property.price) / property.price < 0.2;
          return sameType || similarPrice;
        })
        .slice(0, 4);
      setRelatedProperties(related);
    }
  }, [allProperties, property, id]);

  const handleAddToFavorites = () => {
    if (property) {
      toggleFavorite(property);
    }
  };

  const sendPropertyInquiry = () => {
    const subject = `Inquiry about ${property?.name || 'Property'}`;
    const body = `Hello,\n\nI'm interested in the property at ${property?.address}.\n\nProperty Details:\n- Name: ${property?.name || 'N/A'}\n- Price: $${property?.price?.toLocaleString() || 'N/A'}\n- Type: ${property?.type || 'N/A'}\n- Bedrooms: ${property?.bedrooms || 'N/A'}\n- Bathrooms: ${property?.bathrooms || 'N/A'}\n- Area: ${property?.area || 'N/A'} sq ft\n\nCould you please provide more details and arrange a viewing?\n\nBest regards`;
    
    const mailtoUrl = `mailto:support@yourapp.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    
    Linking.openURL(mailtoUrl).catch(err => {
      Alert.alert("Error", "Could not open email app. Please try again.");
    });
  };

  const handleScheduleTour = () => {
    Alert.alert(
      "Schedule a Tour",
      "To schedule a property tour, please send us an inquiry with your preferred dates and times.",
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Send Inquiry", 
          onPress: () => sendPropertyInquiry()
        }
      ]
    );
  };

  const handleCardPress = (propertyId: string) => {
    router.push(`/properties/${propertyId}`);
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 justify-center items-center bg-gray-50">
        <View className="bg-white rounded-3xl p-10 shadow-sm">
          <ActivityIndicator size="large" color="#16A34A" />
          <Text className="mt-4 font-rubik-medium text-gray-600">Loading property...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !property) {
    return (
      <SafeAreaView className="flex-1 justify-center items-center bg-gray-50 px-5">
        <View className="bg-white rounded-3xl p-8 items-center shadow-sm">
          <View className="bg-red-50 rounded-full p-6 mb-4">
            <Ionicons name="home-outline" size={64} color="#EF4444" />
          </View>
          <Text className="text-2xl font-rubik-bold text-gray-900 mb-2">
            Property Not Found
          </Text>
          <Text className="text-base font-rubik text-gray-600 text-center mb-6">
            The property you're looking for doesn't exist or has been removed.
          </Text>
          <TouchableOpacity
            onPress={() => router.back()}
            className="bg-green-600 px-8 py-4 rounded-full"
          >
            <Text className="text-white font-rubik-bold text-base">Go Back</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // Handle images - ensure it's always an array
  const images = Array.isArray(property.image) 
    ? property.image 
    : property.image 
      ? [property.image] 
      : [icons.home];
  
  const formattedPrice = property.price.toLocaleString('en-US');
  const propertyType = property.type || 'sale';
  const propertyTitle = property.name || property.address;
  const facilities = (property as any).facilities || (property as any).amenities || [];
  const isPropertyFavorited = isFavorite(property.$id);

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        {/* Header Actions */}
        <View className="absolute top-14 left-0 right-0 px-5 z-10 flex-row justify-between items-center">
          <TouchableOpacity
            onPress={() => router.back()}
            className="w-12 h-12 rounded-2xl bg-white items-center justify-center shadow-lg"
          >
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleAddToFavorites}
            className={`w-12 h-12 rounded-2xl ${isPropertyFavorited ? 'bg-red-500' : 'bg-white'} items-center justify-center shadow-lg`}
          >
            <Ionicons 
              name={isPropertyFavorited ? "heart" : "heart-outline"} 
              size={24} 
              color={isPropertyFavorited ? "#FFFFFF" : "#EF4444"} 
            />
          </TouchableOpacity>
        </View>

        {/* Property Images with Modern Design */}
        <View className="relative">
          {images.length > 0 ? (
            <>
              <FlatList
                data={images}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onScroll={(e) => {
                  const index = Math.round(e.nativeEvent.contentOffset.x / width);
                  setActiveImageIndex(index);
                }}
                scrollEventThrottle={16}
                renderItem={({ item }) => (
                  <View className="relative">
                    <Image
                      source={{ uri: item }}
                      className="w-full h-96"
                      style={{ width }}
                      resizeMode="cover"
                    />
                    {/* Gradient Overlay */}
                    <View className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/40 to-transparent" />
                  </View>
                )}
                keyExtractor={(item, index) => index.toString()}
              />
              
              {/* Modern Image Indicators */}
              {images.length > 1 && (
                <View className="absolute bottom-6 left-0 right-0 flex-row justify-center gap-2">
                  {images.map((_, index) => (
                    <View
                      key={index}
                      className={`h-2 rounded-full transition-all ${
                        index === activeImageIndex 
                          ? 'bg-white w-8' 
                          : 'bg-white/50 w-2'
                      }`}
                    />
                  ))}
                </View>
              )}
            </>
          ) : (
            <View className="relative">
              <Image
                source={{ uri: property.image }}
                className="w-full h-96"
                style={{ width }}
                resizeMode="cover"
              />
              {/* Gradient Overlay */}
              <View className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/40 to-transparent" />
            </View>
          )}
        </View>

        {/* Main Content Card */}
        <View className="bg-white rounded-t-3xl -mt-6 px-6 pt-8">
          {/* Price and Type Badge */}
          <View className="flex-row justify-between items-start mb-4">
            <View className="flex-1">
              <Text className="text-4xl font-rubik-bold text-gray-900">
                ${formattedPrice}
              </Text>
              {propertyType === "rent" && (
                <Text className="text-lg font-rubik text-gray-500 mt-1">/month</Text>
              )}
            </View>
            <View className={`px-4 py-2 rounded-full ${
              propertyType === "rent" ? "bg-blue-50" : "bg-green-50"
            }`}>
              <Text className={`font-rubik-bold ${
                propertyType === "rent" ? "text-blue-600" : "text-green-600"
              }`}>
                {propertyType === "rent" ? "For Rent" : "For Sale"}
              </Text>
            </View>
          </View>

          {/* Property Name */}
          <Text className="text-2xl font-rubik-bold text-gray-900 mb-4">
            {propertyTitle}
          </Text>

          {/* Location with Icon */}
          <View className="flex-row items-center bg-gray-50 rounded-2xl p-4 mb-6">
            <View className="bg-green-100 rounded-full p-2 mr-3">
              <Ionicons name="location" size={20} color="#16A34A" />
            </View>
            <Text className="text-base font-rubik-medium text-gray-700 flex-1">
              {property.address}
            </Text>
          </View>

          {/* Rating */}
          {property.rating && (
            <View className="flex-row items-center bg-yellow-50 rounded-2xl px-4 py-3 mb-6">
              <Ionicons name="star" size={22} color="#F59E0B" />
              <Text className="text-lg font-rubik-bold text-gray-900 ml-2">
                {property.rating}
              </Text>
              <Text className="text-sm font-rubik text-gray-600 ml-1">/5</Text>
            </View>
          )}

          {/* Property Features - Modern Grid */}
          <View className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-6 mb-8">
            <Text className="text-lg font-rubik-bold text-gray-900 mb-4">Property Features</Text>
            <View className="flex-row flex-wrap gap-4">
              <View className="bg-white rounded-2xl p-4 flex-1 min-w-[140px] items-center shadow-sm">
                <View className="bg-green-100 rounded-full p-3 mb-2">
                  <MaterialCommunityIcons name="bed-king-outline" size={28} color="#16A34A" />
                </View>
                <Text className="text-2xl font-rubik-bold text-gray-900">
                  {property.bedrooms || "N/A"}
                </Text>
                <Text className="text-xs font-rubik text-gray-600 mt-1">
                  Bedrooms
                </Text>
              </View>
              
              <View className="bg-white rounded-2xl p-4 flex-1 min-w-[140px] items-center shadow-sm">
                <View className="bg-blue-100 rounded-full p-3 mb-2">
                  <MaterialCommunityIcons name="shower" size={28} color="#3B82F6" />
                </View>
                <Text className="text-2xl font-rubik-bold text-gray-900">
                  {property.bathrooms || "N/A"}
                </Text>
                <Text className="text-xs font-rubik text-gray-600 mt-1">
                  Bathrooms
                </Text>
              </View>
              
              <View className="bg-white rounded-2xl p-4 flex-1 min-w-[140px] items-center shadow-sm">
                <View className="bg-red-100 rounded-full p-3 mb-2">
                  <MaterialCommunityIcons name="arrow-expand-all" size={28} color="#EF4444" />
                </View>
                <Text className="text-xl font-rubik-bold text-gray-900">
                  {property.area || "N/A"}
                </Text>
                <Text className="text-xs font-rubik text-gray-600 mt-1">
                  sq ft
                </Text>
              </View>
              
              <View className="bg-white rounded-2xl p-4 flex-1 min-w-[140px] items-center shadow-sm">
                <View className="bg-purple-100 rounded-full p-3 mb-2">
                  <FontAwesome name="building-o" size={24} color="#9333EA" />
                </View>
                <Text className="text-lg font-rubik-bold text-gray-900 capitalize">
                  {property.type || "N/A"}
                </Text>
                <Text className="text-xs font-rubik text-gray-600 mt-1">
                  Type
                </Text>
              </View>
            </View>
          </View>

          {/* Description */}
          <View className="mb-8">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-6 bg-green-600 rounded-full mr-3" />
              <Text className="text-xl font-rubik-bold text-gray-900">
                Description
              </Text>
            </View>
            <Text className="text-base font-rubik text-gray-600 leading-7">
              {property.description || "No description available for this property."}
            </Text>
          </View>

          {/* Facilities/Amenities */}
          {facilities.length > 0 && (
            <View className="mb-8">
              <View className="flex-row items-center mb-4">
                <View className="w-1 h-6 bg-red-500 rounded-full mr-3" />
                <Text className="text-xl font-rubik-bold text-gray-900">
                  Amenities
                </Text>
              </View>
              <View className="flex-row flex-wrap gap-3">
                {facilities.map((facility: string, index: number) => (
                  <View 
                    key={index} 
                    className="flex-row items-center bg-green-50 px-4 py-3 rounded-xl border border-green-100"
                  >
                    <Ionicons name="checkmark-circle" size={20} color="#16A34A" />
                    <Text className="ml-2 font-rubik-medium text-gray-700">
                      {facility}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* Contact Section - Modern Design */}
          <View className="bg-gradient-to-br from-red-50 to-rose-50 rounded-3xl p-6 mb-8 border border-red-100">
            <View className="flex-row items-center mb-4">
              <View className="w-1 h-6 bg-red-500 rounded-full mr-3" />
              <Text className="text-xl font-rubik-bold text-gray-900">
                Get In Touch
              </Text>
            </View>
            
            <Text className="text-base font-rubik text-gray-600 mb-6 leading-6">
              Interested in this property? Send an inquiry to connect with the property owner and schedule a viewing.
            </Text>
            
            {/* Action Buttons */}
            <View className="gap-3">
              <TouchableOpacity
                onPress={sendPropertyInquiry}
                className="bg-green-600 py-4 px-6 rounded-2xl flex-row items-center justify-center shadow-md"
              >
                <Ionicons name="mail" size={22} color="white" />
                <Text className="ml-3 text-white font-rubik-bold text-base">
                  Send Inquiry
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={handleScheduleTour}
                className="bg-white py-4 px-6 rounded-2xl flex-row items-center justify-center border-2 border-green-600"
              >
                <MaterialIcons name="date-range" size={22} color="#16A34A" />
                <Text className="ml-3 text-green-600 font-rubik-bold text-base">
                  Schedule Tour
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Similar Properties */}
          {relatedProperties.length > 0 && (
            <View className="mb-32">
              <View className="flex-row items-center justify-between mb-4">
                <View className="flex-row items-center">
                  <View className="w-1 h-6 bg-green-600 rounded-full mr-3" />
                  <Text className="text-xl font-rubik-bold text-gray-900">
                    Similar Properties
                  </Text>
                </View>
                <TouchableOpacity onPress={() => router.push("/explore")}>
                  <Text className="text-base font-rubik-bold text-green-600">
                    See all →
                  </Text>
                </TouchableOpacity>
              </View>
              
              <FlatList
                data={relatedProperties}
                renderItem={({ item }) => (
                  <View style={{ width: 280, marginRight: 16 }}>
                    <Card 
                      item={item} 
                      onPress={() => handleCardPress(item.$id)}
                    />
                  </View>
                )}
                keyExtractor={(item) => item.$id}
                horizontal
                showsHorizontalScrollIndicator={false}
              />
            </View>
          )}
        </View>
      </ScrollView>

      {/* Floating Add to Favorites Button */}
      <TouchableOpacity
        onPress={handleAddToFavorites}
        className={`absolute bottom-24 right-6 w-16 h-16 rounded-full ${
          isPropertyFavorited ? 'bg-red-500' : 'bg-green-600'
        } items-center justify-center shadow-2xl`}
        style={{
          shadowColor: isPropertyFavorited ? '#EF4444' : '#16A34A',
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <Ionicons 
          name={isPropertyFavorited ? "checkmark" : "add"} 
          size={32} 
          color="white" 
        />
      </TouchableOpacity>

      {/* Fixed Bottom Actions */}
      <View className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4">
        <View className="flex-row gap-3">
          <TouchableOpacity
            onPress={sendPropertyInquiry}
            className="flex-1 bg-white border-2 border-green-600 rounded-2xl py-4 flex-row items-center justify-center"
          >
            <Ionicons name="mail-outline" size={22} color="#16A34A" />
            <Text className="ml-2 font-rubik-bold text-green-600">Inquiry</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            onPress={handleScheduleTour}
            className="flex-1 bg-green-600 rounded-2xl py-4 flex-row items-center justify-center shadow-md"
          >
            <MaterialIcons name="date-range" size={22} color="white" />
            <Text className="ml-2 font-rubik-bold text-white">Book Tour</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

export default PropertyDetails;