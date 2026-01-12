// app/(tabs)/profile.tsx
import icons from '@/constants/icons'
import { logout } from '@/lib/appwrite'
import { useGlobalContext } from '@/lib/global-provider'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import React from 'react'
import { Alert, Image, ImageSourcePropType, ScrollView, Text, TouchableOpacity, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context';

interface SettingsItemProps {
  icon: ImageSourcePropType;
  title: string;
  subtitle?: string;
  onPress?: () => void;
  isDestructive?: boolean;
  showArrow?: boolean;
}

const SettingsItem = ({ icon, title, subtitle, onPress, isDestructive = false, showArrow = true }: SettingsItemProps) => (
  <TouchableOpacity 
    onPress={onPress} 
    className='flex flex-row items-center justify-between py-4 px-6 bg-white rounded-2xl mb-3 shadow-sm'
    style={{shadowColor: '#000', shadowOffset: {width: 0, height: 1}, shadowOpacity: 0.05, shadowRadius: 2}}
  >
    <View className='flex flex-row items-center gap-4 flex-1'>
      <View className={`p-3 rounded-xl ${isDestructive ? 'bg-red-50' : 'bg-emerald-50'}`}>
        <Image 
          source={icon} 
          className='size-5' 
          tintColor={isDestructive ? '#DC2626' : '#059669'}
        />
      </View>
      <View className='flex-1'>
        <Text className={`text-base font-rubik-medium ${isDestructive ? 'text-red-600' : 'text-gray-800'}`}>
          {title}
        </Text>
        {subtitle && (
          <Text className='text-sm font-rubik-regular text-gray-500 mt-1'>
            {subtitle}
          </Text>
        )}
      </View>
    </View>
    {showArrow && (
      <Image 
        source={icons.rightArrow} 
        className='size-4' 
        tintColor={isDestructive ? '#DC2626' : '#9CA3AF'}
      />
    )}
  </TouchableOpacity>
)

const Profile = () => {
  const { user, refetch } = useGlobalContext()
  
  const handleLogout = async () => {
    Alert.alert(
      "Logout",
      "Are you sure you want to logout?",
      [
        {
          text: "Cancel",
          style: "cancel"
        },
        {
          text: "Logout",
          style: "destructive",
          onPress: async () => {
            const result = await logout()
            if (result) {
              Alert.alert("Success", "Logged out successfully")
              refetch({})
            } else {
              Alert.alert("Error", "Failed to log out. Please try again.")
            }
          }
        }
      ]
    )
  }

  const handleEditProfile = () => {
    router.push('/edit-profile')
  }

  const stats = [
    { label: 'Bookings', value: '12', color: 'bg-red-500' },
    { label: 'Reviews', value: '4.8', color: 'bg-emerald-500' },
    { label: 'Points', value: '1.2k', color: 'bg-amber-500' },
  ]

  return (
    <SafeAreaView className='flex-1 bg-gray-50'>
      <ScrollView 
        showsVerticalScrollIndicator={false}
        className='flex-1'
      >
        {/* Header with Gradient */}
        <LinearGradient
          colors={['#DC2626', '#B91C1C']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          className='pb-6'
        >
          <View className='px-6 pt-4'>
            <View className='flex-row justify-between items-center mb-6'>
              <Text className='text-2xl font-rubik-bold text-white'>Profile</Text>
              <TouchableOpacity className='bg-white/20 p-2 rounded-full'>
                <Image source={icons.bell} className='size-5' tintColor="#FFFFFF" />
              </TouchableOpacity>
            </View>

            {/* Profile Card */}
            <View className='bg-white rounded-3xl p-6 shadow-lg'>
              <View className='flex-row items-center'>
                <TouchableOpacity 
                  onPress={handleEditProfile}
                  className='relative'
                >
                  {user?.avatar ? (
                    <Image 
                      source={{uri: user.avatar}} 
                      className="size-24 rounded-full border-4 border-emerald-100" 
                    />
                  ) : (
                    <View className="size-24 rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center border-4 border-emerald-100">
                      <Text className="text-4xl text-white font-rubik-bold">
                        {user?.name?.charAt(0)?.toUpperCase() || 'U'}
                      </Text>
                    </View>
                  )}
                  <TouchableOpacity 
                    className='absolute bottom-0 right-0 bg-emerald-500 p-2 rounded-full border-2 border-white'
                    onPress={handleEditProfile}
                  >
                    <Image source={icons.edit} className='size-4' tintColor="#FFFFFF" />
                  </TouchableOpacity>
                </TouchableOpacity>
                
                <View className='ml-6 flex-1'>
                  <Text className='text-2xl font-rubik-bold text-gray-900'>
                    {user?.name || 'User'}
                  </Text>
                  <Text className='text-gray-600 font-rubik-regular mt-1'>
                    {user?.email || 'user@example.com'}
                  </Text>
                  <TouchableOpacity 
                    onPress={handleEditProfile}
                    className='bg-red-50 px-4 py-1.5 rounded-full mt-3 self-start'
                  >
                    <Text className='text-red-600 text-sm font-rubik-medium'>
                      Edit Profile
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Stats */}
              <View className='flex-row justify-between mt-8'>
                {stats.map((stat, index) => (
                  <View key={index} className='items-center'>
                    <View className={`${stat.color} p-3 rounded-full`}>
                      <Text className='text-white font-rubik-bold text-lg'>
                        {stat.value}
                      </Text>
                    </View>
                    <Text className='text-gray-600 font-rubik-medium mt-2'>
                      {stat.label}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        </LinearGradient>

        {/* Settings Sections */}
        <View className='px-6 -mt-4'>
          {/* Account Section */}
          <View className='mb-6'>
            <Text className='text-sm font-rubik-medium text-gray-500 uppercase tracking-wider mb-3 ml-2'>
              Account
            </Text>
            <View className='bg-white rounded-2xl overflow-hidden'>
              <SettingsItem 
                icon={icons.person} 
                title="Personal Information" 
                subtitle="Update your personal details"
                onPress={() => router.push('/edit-profile')}
              />
              <View className='h-px bg-gray-100 mx-6' />
              <SettingsItem 
                icon={icons.calendar} 
                title="My Bookings" 
                subtitle="View and manage bookings"
                onPress={() => router.push('/bookings')}
              />
              <View className='h-px bg-gray-100 mx-6' />
              <SettingsItem 
                icon={icons.wallet} 
                title="Payment Methods" 
                subtitle="Manage your payment options"
                onPress={() => router.push('/payments')}
              />
            </View>
          </View>

          {/* Preferences Section */}
          <View className='mb-6'>
            <Text className='text-sm font-rubik-medium text-gray-500 uppercase tracking-wider mb-3 ml-2'>
              Preferences
            </Text>
          
          </View>

          {/* Support Section */}
          <View className='mb-6'>
            <Text className='text-sm font-rubik-medium text-gray-500 uppercase tracking-wider mb-3 ml-2'>
              Support
            </Text>
          
          </View>

          {/* Logout Section */}
          <TouchableOpacity
            onPress={handleLogout}
            className='bg-white rounded-2xl p-6 flex-row items-center justify-center mb-8 shadow-sm'
            style={{shadowColor: '#000', shadowOffset: {width: 0, height: 1}, shadowOpacity: 0.05, shadowRadius: 2}}
          >
            <Image source={icons.logout} className='size-5 mr-3' tintColor="#DC2626" />
            <Text className='text-red-600 text-lg font-rubik-semibold'>
              Logout
            </Text>
          </TouchableOpacity>

          {/* App Version */}
          <View className='items-center mb-10'>
            <Text className='text-gray-400 text-sm font-rubik-regular'>
              Version 1.0.0
            </Text>
          </View>
        </View>
      </ScrollView> 
    </SafeAreaView>
  )
}

export default Profile