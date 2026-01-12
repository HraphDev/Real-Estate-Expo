import icons from "@/constants/icons";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { Card, FeaturedCard } from "@/components/Cards";
import Filters from "@/components/Filters";
import NoResults from "@/components/NoResults";

import { getLatestProperties, getProperties } from "@/lib/appwrite";
import { useGlobalContext } from "@/lib/global-provider";
import { useAppwrite } from "@/lib/useAppwrite";

export default function Index() {
  const { user } = useGlobalContext();
  const params = useLocalSearchParams<{ query?: string; filter?: string }>();

  // Data fetching hooks
  const { data: latestProperties, loading: latestPropertiesLoading } =
    useAppwrite({
      fn: getLatestProperties,
    });

  const {
    data: properties,
    refetch,
    loading: propertiesLoading,
  } = useAppwrite({
    fn: getProperties,
    params: {
      filter: params.filter || "",
      query: params.query || "",
      limit: 6,
    },
    skip: true,
  });

  // Refetch when filter or query params change
  useEffect(() => {
    refetch({
      filter: params.filter || "",
      query: params.query || "",
      limit: 6,
    });
  }, [params.filter, params.query]);

  // Navigation handler
  const handleCardPress = (id: string) => router.push(`/properties/${id}`);

  // Header component for the main FlatList
  const ListHeader = () => (
    <View className="px-5 pb-6">
      {/* User Greeting Section - New Design */}
      <View className="mt-6 mb-6">
        <View className="bg-gradient-to-br from-green-600 to-green-700 rounded-3xl p-6 shadow-lg">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              {/* User Avatar */}
              <View className="relative">
                <Image
                  source={{ uri: user?.avatar }}
                  className="w-16 h-16 rounded-2xl bg-white/20 border-2 border-white/30"
                  resizeMode="cover"
                />
                <View className="absolute -bottom-1 -right-1 w-5 h-5 bg-red-500 rounded-full border-2 border-white shadow-md" />
              </View>
              
              {/* Greeting Text */}
              <View className="ml-4 flex-1">
                <Text className="text-sm font-rubik text-gray-700 mb-1">
                  Welcome Back 👋
                </Text>
                <Text className="text-xl font-rubik-bold text-gray-900">
                  {user?.name || "Guest"}
                </Text>
              </View>
            </View>
            
            {/* Notification Icon */}
            <TouchableOpacity 
              className="p-3 rounded-2xl bg-white/20 active:bg-white/30 backdrop-blur-sm"
              onPress={() => router.push("/notifications")}
            >
              <View className="relative">
                <Image source={icons.bell} className="w-6 h-6 tint-white" />
                <View className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-red-500 rounded-full items-center justify-center border-2 border-white shadow-sm">
                  <Text className="text-xs text-white font-rubik-bold">2</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Featured Properties Section - New Design */}
      <View className="mb-8">
        <View className="bg-green-50 rounded-2xl p-5 border border-green-100">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-1">
              <View className="flex-row items-center mb-2">
                <View className="w-1.5 h-6 bg-green-600 rounded-full mr-3" />
                <Text className="text-2xl font-rubik-bold text-gray-900">
                  Featured Properties
                </Text>
              </View>
              <Text className="text-sm font-rubik text-gray-600 ml-6">
                Handpicked exclusive listings
              </Text>
            </View>
            <TouchableOpacity 
              onPress={() => router.push("/explore")}
              className="px-3 py-2 rounded-lg bg-green-600 active:bg-green-700 shadow-md"
            >
              <Text className="text-xs font-rubik-bold text-white">
                See All →
              </Text>
            </TouchableOpacity>
          </View>

          {/* Featured Properties List */}
          {latestPropertiesLoading ? (
            <View className="h-64 items-center justify-center bg-white rounded-xl mt-4">
              <ActivityIndicator size="large" color="#16A34A" />
              <Text className="mt-3 text-gray-500 font-rubik">Loading featured properties...</Text>
            </View>
          ) : !latestProperties || latestProperties.length === 0 ? (
            <View className="mt-4">
              <NoResults />
            </View>
          ) : (
            <View className="mt-4">
              <FlatList
                data={latestProperties}
                renderItem={({ item }) => (
                  <FeaturedCard
                    item={item}
                    onPress={() => handleCardPress(item.$id)}
                  />
                )}
                keyExtractor={(item) => item.$id}
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerClassName="gap-4"
                snapToAlignment="start"
                decelerationRate="fast"
                snapToInterval={320}
              />
            </View>
          )}
        </View>
      </View>

      {/* Recommendations Section - New Design */}
      <View>
        <View className="bg-red-50 rounded-2xl p-5 border border-red-100 mb-6">
          <View className="flex-row items-center justify-between mb-4">
            <View className="flex-1">
              <View className="flex-row items-center mb-2">
                <View className="w-1.5 h-6 bg-red-500 rounded-full mr-3" />
                <Text className="text-2xl font-rubik-bold text-gray-900">
                  Top Picks For You
                </Text>
              </View>
              <Text className="text-sm font-rubik text-gray-600 ml-6">
                Personalized recommendations
              </Text>
            </View>
            <TouchableOpacity 
              onPress={() => router.push("/explore")}
              className="px-3 py-2 rounded-lg bg-red-500 active:bg-red-600 shadow-md"
            >
              <Text className="text-xs font-rubik-bold text-white">
                See All →
              </Text>
            </TouchableOpacity>
          </View>

          {/* Filters Component */}
          <View className="bg-white rounded-xl p-4 shadow-sm">
            <Filters />
          </View>
        </View>
      </View>
    </View>
  );

  // Main render
  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <FlatList
        data={properties}
        numColumns={2}
        renderItem={({ item }) => (
          <Card 
            item={item} 
            onPress={() => handleCardPress(item.$id)} 
          />
        )}
        keyExtractor={(item) => item.$id}
        contentContainerClassName="pb-8"
        columnWrapperClassName="gap-4 px-5 mb-4"
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={ListHeader}
        ListEmptyComponent={
          propertiesLoading ? (
            <View className="py-12 items-center justify-center">
              <View className="bg-white rounded-2xl p-8 shadow-sm">
                <ActivityIndicator size="large" color="#16A34A" />
                <Text className="mt-4 text-gray-600 font-rubik-medium text-center">
                  Finding perfect properties...
                </Text>
              </View>
            </View>
          ) : (
            <NoResults 
              title="No Properties Found"
              message="Try adjusting your filters or search"
            />
          )
        }
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        windowSize={10}
        removeClippedSubviews={true}
      />
    </SafeAreaView>
  );
}