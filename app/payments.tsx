import { router } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface Card {
  id: string;
  number: string;
  expiry: string;
  isDefault: boolean;
}

export default function Payments() {
  const [cards, setCards] = useState<Card[]>([
    { id: "1", number: "4242", expiry: "12/25", isDefault: true },
  ]);

  const [modalVisible, setModalVisible] = useState(false);
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");

  const addCard = () => {
    if (!number || !expiry) {
      Alert.alert("Error", "Fill all fields");
      return;
    }

    setCards([
      ...cards,
      {
        id: Date.now().toString(),
        number: number.slice(-4),
        expiry,
        isDefault: cards.length === 0,
      },
    ]);

    setModalVisible(false);
    setNumber("");
    setExpiry("");
  };

  const setDefault = (id: string) => {
    setCards(cards.map(c => ({ ...c, isDefault: c.id === id })));
  };

  const removeCard = (id: string) => {
    setCards(cards.filter(c => c.id !== id));
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row justify-between items-center p-4 bg-white">
        <TouchableOpacity onPress={() => router.back()}>
          <Text>⬅</Text>
        </TouchableOpacity>
        <Text className="text-lg font-bold">Payments</Text>
        <TouchableOpacity onPress={() => setModalVisible(true)}>
          <Text className="text-blue-600 text-xl">+</Text>
        </TouchableOpacity>
      </View>

      {/* Cards */}
      <ScrollView className="p-4">
        {cards.map(card => (
          <View
            key={card.id}
            className="bg-white p-4 rounded-xl mb-3"
          >
            <Text className="font-bold">
              Card •••• {card.number}
            </Text>
            <Text className="text-gray-500">Expiry {card.expiry}</Text>

            {card.isDefault && (
              <Text className="text-green-600 mt-1">Default</Text>
            )}

            <View className="flex-row mt-3">
              <TouchableOpacity
                className="flex-1 mr-2 bg-blue-100 py-2 rounded-lg"
                onPress={() => setDefault(card.id)}
              >
                <Text className="text-center">Set Default</Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="flex-1 ml-2 bg-red-100 py-2 rounded-lg"
                onPress={() => removeCard(card.id)}
              >
                <Text className="text-center text-red-600">Remove</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      {/* Add Card Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-white p-6 rounded-t-3xl">
            <Text className="text-lg font-bold mb-4">Add Card</Text>

            <TextInput
              placeholder="Card Number"
              className="border p-3 rounded-lg mb-3"
              keyboardType="numeric"
              onChangeText={setNumber}
            />

            <TextInput
              placeholder="MM/YY"
              className="border p-3 rounded-lg mb-4"
              onChangeText={setExpiry}
            />

            <TouchableOpacity
              className="bg-emerald-600 py-3 rounded-lg"
              onPress={addCard}
            >
              <Text className="text-white text-center font-bold">
                Save
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              className="mt-2 py-3"
              onPress={() => setModalVisible(false)}
            >
              <Text className="text-center text-gray-500">Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
