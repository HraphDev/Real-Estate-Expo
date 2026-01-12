// lib/favorites-provider.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { PropertyDocument } from './appwrite';

interface FavoritesContextType {
  favorites: PropertyDocument[];
  addToFavorites: (property: PropertyDocument) => void;
  removeFromFavorites: (propertyId: string) => void;
  isFavorite: (propertyId: string) => boolean;
  toggleFavorite: (property: PropertyDocument) => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider = ({ children }: { children: React.ReactNode }) => {
  const [favorites, setFavorites] = useState<PropertyDocument[]>([]);

  // Load favorites from AsyncStorage on mount
  useEffect(() => {
    loadFavorites();
  }, []);

  // Save favorites to AsyncStorage whenever they change
  useEffect(() => {
    saveFavorites();
  }, [favorites]);

  const loadFavorites = async () => {
    try {
      const stored = await AsyncStorage.getItem('@favorites');
      if (stored) {
        setFavorites(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  const saveFavorites = async () => {
    try {
      await AsyncStorage.setItem('@favorites', JSON.stringify(favorites));
    } catch (error) {
      console.error('Error saving favorites:', error);
    }
  };

  const addToFavorites = (property: PropertyDocument) => {
    if (!isFavorite(property.$id)) {
      setFavorites(prev => [...prev, property]);
      Alert.alert('Added to Favorites', `${property.name} has been added to your favorites`);
    }
  };

  const removeFromFavorites = (propertyId: string) => {
    setFavorites(prev => prev.filter(item => item.$id !== propertyId));
  };

  const isFavorite = (propertyId: string) => {
    return favorites.some(item => item.$id === propertyId);
  };

  const toggleFavorite = (property: PropertyDocument) => {
    if (isFavorite(property.$id)) {
      removeFromFavorites(property.$id);
      Alert.alert('Removed from Favorites', `${property.name} has been removed from your favorites`);
    } else {
      addToFavorites(property);
    }
  };

  return (
    <FavoritesContext.Provider value={{
      favorites,
      addToFavorites,
      removeFromFavorites,
      isFavorite,
      toggleFavorite,
    }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider');
  }
  return context;
};