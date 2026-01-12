import { GlobalProvider } from '@/lib/global-provider';
import { useFonts } from 'expo-font';
import { SplashScreen, Stack } from 'expo-router';
import React, { useEffect } from 'react';
import "./globals.css";
import { FavoritesProvider } from '@/lib/favorites-provider';
// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync()
function RootLayout() {
  const [fontsLoaded] = useFonts({
    "Rubik-Bold": require("../assets/fonts/Rubik-Bold.ttf"),
    "Rubik-Regular": require("../assets/fonts/Rubik-Regular.ttf"),
    "Rubik-Medium": require("../assets/fonts/Rubik-Medium.ttf"),
    "Rubik-SemiBold": require("../assets/fonts/Rubik-SemiBold.ttf"),
    "Rubik-light": require("../assets/fonts/Rubik-Light.ttf"),
    "Rubik-ExtraBold": require("../assets/fonts/Rubik-ExtraBold.ttf"),
  })

  useEffect(() => { 
    if (fontsLoaded) {
      SplashScreen.hideAsync(); 
    }
    }, [fontsLoaded]);
    if(!fontsLoaded) return null;

  return (
  <GlobalProvider>
          <FavoritesProvider>
 <Stack screenOptions={{headerShown: false}}/>; 
          </FavoritesProvider>
  </GlobalProvider>
  )
  
}

export default RootLayout
