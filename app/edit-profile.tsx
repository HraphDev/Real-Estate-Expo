// app/edit-profile.tsx
import icons from '@/constants/icons'
import { deleteAccount, updateUserProfile, uploadImage } from '@/lib/appwrite'
import { useGlobalContext } from '@/lib/global-provider'
import * as ImagePicker from 'expo-image-picker'
import { router } from 'expo-router'
import React, { useEffect, useState } from 'react'
import {
    ActivityIndicator,
    Alert,
    Image,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

const EditProfile = () => {
  const { user, refetch } = useGlobalContext()
  const [loading, setLoading] = useState(false)
  const [deleting, setDeleting] = useState(false)
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    bio: '',
    avatar: '',
  })

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',    
        phone: user.phone || '',
        bio: user.bio || '',
        avatar: user.avatar || '',
      })
    }
  }, [user])

  const handleImagePick = async () => {
    try {
      const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync()
      
      if (!permissionResult.granted) {
        Alert.alert('Permission required', 'Please allow access to your photo library')
        return
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      })

      if (!result.canceled && result.assets[0].uri) {
        setFormData({ ...formData, avatar: result.assets[0].uri })
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image')
      console.error('Image pick error:', error)
    }
  }

  const handleTakePhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync()
      
      if (!permissionResult.granted) {
        Alert.alert('Permission required', 'Please allow access to your camera')
        return
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      })

      if (!result.canceled && result.assets[0].uri) {
        setFormData({ ...formData, avatar: result.assets[0].uri })
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo')
      console.error('Camera error:', error)
    }
  }

  const handleUpdateProfile = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'Name is required')
      return
    }

    if (!user?.$id) {
      Alert.alert('Error', 'User ID is missing')
      return
    }

    setLoading(true)
    try {
      let avatarUrl = formData.avatar
      
      // Upload new image if it's a local URI (starts with file://)
      if (formData.avatar && formData.avatar.startsWith('file://')) {
        const uploadedImage = await uploadImage(formData.avatar)
        avatarUrl = typeof uploadedImage?.href === 'string' ? uploadedImage.href : formData.avatar
      }

      const updatedData = {
        name: formData.name,
        avatar: avatarUrl,
        phone: formData.phone,
        bio: formData.bio,
      }

      const success = await updateUserProfile(user.$id, updatedData)
      
      if (success) {
        Alert.alert('Success', 'Profile updated successfully')
        refetch({})
        router.back()
      } else {
        Alert.alert('Error', 'Failed to update profile')
      }
    } catch (error) {
      Alert.alert('Error', 'Something went wrong')
      console.error('Update error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    Alert.alert(
      'Delete Account',
      'Are you sure you want to delete your account? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            if (!user?.$id) {
              Alert.alert('Error', 'User ID is missing')
              return
            }
            setDeleting(true)
            try {
              const success = await deleteAccount(user.$id)
              if (success) {
                Alert.alert('Success', 'Account deleted successfully')
                router.replace('/')
              } else {
                Alert.alert('Error', 'Failed to delete account')
              }
            } catch (error) {
              Alert.alert('Error', 'Something went wrong')
              console.error('Delete error:', error)
            } finally {
              setDeleting(false)
            }
          },
        },
      ]
    )
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="flex-1 px-6">
        {/* Header */}
        <View className="flex-row items-center justify-between mt-5 mb-8">
          <TouchableOpacity onPress={() => router.back()}>
            <Image source={icons.backArrow} className="size-6" />
          </TouchableOpacity>
          <Text className="text-xl font-rubik-bold">Edit Profile</Text>
          <View className="size-6" />
        </View>

        {/* Avatar Section */}
        <View className="items-center mb-8">
          <View className="relative">
            {formData.avatar ? (
              <Image 
                source={{ uri: formData.avatar }} 
                className="size-32 rounded-full" 
              />
            ) : (
              <View className="size-32 rounded-full bg-gray-200 items-center justify-center">
                <Text className="text-5xl text-gray-400">
                  {formData.name?.charAt(0) || 'U'}
                </Text>
              </View>
            )}
            
            <TouchableOpacity 
              className="absolute bottom-0 right-0 bg-emerald-600 p-3 rounded-full"
              onPress={() => {
                Alert.alert(
                  'Change Profile Picture',
                  'Choose an option',
                  [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Take Photo', onPress: handleTakePhoto },
                    { text: 'Choose from Library', onPress: handleImagePick },
                    { text: 'Remove Photo', onPress: () => setFormData({...formData, avatar: ''}) },
                  ]
                )
              }}
            >
              <Image source={icons.edit} className="size-5 tint-white" />
            </TouchableOpacity>
          </View>
          
          <TouchableOpacity onPress={handleImagePick}>
            <Text className="text-emerald-600 font-rubik-medium mt-3">
              Change Profile Picture
            </Text>
          </TouchableOpacity>
        </View>

        {/* Form Fields */}
        <View className="space-y-4">
          <View>
            <Text className="text-gray-600 font-rubik-medium mb-2">Full Name *</Text>
            <TextInput
              className="bg-gray-50 rounded-xl px-4 py-3 text-base border border-gray-200"
              placeholder="Enter your full name"
              value={formData.name}
              onChangeText={(text) => setFormData({...formData, name: text})}
            />
          </View>

          <View>
            <Text className="text-gray-600 font-rubik-medium mb-2">Email Address</Text>
            <TextInput
              className="bg-gray-100 rounded-xl px-4 py-3 text-base border border-gray-200 text-gray-500"
              value={formData.email}
              editable={false}
              selectTextOnFocus={false}
            />
            <Text className="text-gray-400 text-sm mt-1">
              Email cannot be changed via OAuth
            </Text>
          </View>

          <View>
            <Text className="text-gray-600 font-rubik-medium mb-2">Phone Number</Text>
            <TextInput
              className="bg-gray-50 rounded-xl px-4 py-3 text-base border border-gray-200"
              placeholder="Enter your phone number"
              value={formData.phone}
              onChangeText={(text) => setFormData({...formData, phone: text})}
              keyboardType="phone-pad"
            />
          </View>

          <View>
            <Text className="text-gray-600 font-rubik-medium mb-2">Bio</Text>
            <TextInput
              className="bg-gray-50 rounded-xl px-4 py-3 text-base border border-gray-200 h-32"
              placeholder="Tell us about yourself..."
              value={formData.bio}
              onChangeText={(text) => setFormData({...formData, bio: text})}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>
        </View>

        {/* Save Button */}
        <TouchableOpacity
          className="bg-emerald-600 rounded-xl py-4 mt-8 mb-4"
          onPress={handleUpdateProfile}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text className="text-white text-center font-rubik-bold text-lg">
              Save Changes
            </Text>
          )}
        </TouchableOpacity>

        {/* Danger Zone */}
        <View className="mt-8 border-t border-gray-200 pt-8">
          <Text className="text-red-500 font-rubik-bold mb-4">Danger Zone</Text>
          
          <TouchableOpacity
            className="bg-red-50 border border-red-200 rounded-xl py-4 items-center"
            onPress={handleDeleteAccount}
            disabled={deleting}
          >
            {deleting ? (
              <ActivityIndicator color="#ef4444" />
            ) : (
              <Text className="text-red-500 font-rubik-bold">
                Delete Account
              </Text>
            )}
          </TouchableOpacity>
          <Text className="text-gray-500 text-sm text-center mt-2 px-4">
            This will log you out of the application
          </Text>
        </View>

        <View className="h-20" />
      </ScrollView>
    </SafeAreaView>
  )
}

export default EditProfile