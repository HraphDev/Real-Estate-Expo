// app/payments.tsx - Updated with Card Scanning
import icons from '@/constants/icons'
import { useGlobalContext } from '@/lib/global-provider'
import { router } from 'expo-router'
import React, { useState } from 'react'
import {
    Alert,
    Image,
    Modal,
    PermissionsAndroid,
    Platform,
    ScrollView,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'

interface PaymentMethod {
  id: string;
  type: 'card' | 'paypal' | 'bank';
  name: string;
  lastFour?: string;
  email?: string;
  isDefault: boolean;
  cardType?: 'visa' | 'mastercard' | 'amex' | 'discover';
  expiry?: string;
}

const Payments = () => {
  const { user } = useGlobalContext()
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([
    {
      id: '1',
      type: 'card',
      name: 'Visa',
      lastFour: '4242',
      cardType: 'visa',
      expiry: '12/25',
      isDefault: true,
    },
    {
      id: '2',
      type: 'paypal',
      name: 'PayPal',
      email: 'user@example.com',
      isDefault: false,
    },
  ])
  
  const [modalVisible, setModalVisible] = useState(false)
  const [scanModalVisible, setScanModalVisible] = useState(false)
  const [methodType, setMethodType] = useState<'card' | 'paypal' | 'bank'>('card')
  const [useCameraScan, setUseCameraScan] = useState(false)
  const [scanning, setScanning] = useState(false)
  
  const [formData, setFormData] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    name: '',
    email: '',
    bankName: '',
    accountNumber: '',
    cardType: 'visa',
  })

  const cardTypes = [
    { id: 'visa', name: 'Visa', icon: icons.wallet },
    { id: 'mastercard', name: 'Mastercard', icon: icons.wallet },
    { id: 'amex', name: 'American Express', icon: icons.wallet },
    { id: 'discover', name: 'Discover', icon: icons.wallet },
  ]

  const requestCameraPermission = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: "Camera Permission",
            message: "App needs camera permission to scan cards",
            buttonNeutral: "Ask Me Later",
            buttonNegative: "Cancel",
            buttonPositive: "OK"
          }
        )
        return granted === PermissionsAndroid.RESULTS.GRANTED
      } catch (err) {
        console.warn(err)
        return false
      }
    }
    return true
  }

  const handleScanCard = async () => {
    const hasPermission = await requestCameraPermission()
    if (!hasPermission) {
      Alert.alert('Permission Required', 'Camera permission is required to scan cards')
      return
    }

    setScanning(true)
    setScanModalVisible(true)
    
    // Simulate card scanning
    setTimeout(() => {
      // In real app, use OCR library like react-native-cardscan
      const mockCardData = {
        number: '4242424242424242',
        expiry: '12/25',
        name: 'John Doe'
      }
      
      setFormData({
        ...formData,
        cardNumber: mockCardData.number,
        expiry: mockCardData.expiry,
        name: mockCardData.name,
        cardType: detectCardType(mockCardData.number)
      })
      
      setScanning(false)
      setScanModalVisible(false)
      setModalVisible(true)
      Alert.alert('Success', 'Card scanned successfully')
    }, 2000)
  }

  const detectCardType = (cardNumber: string): 'visa' | 'mastercard' | 'amex' | 'discover' => {
    const cleanNumber = cardNumber.replace(/\s/g, '')
    
    if (/^4/.test(cleanNumber)) return 'visa'
    if (/^5[1-5]/.test(cleanNumber)) return 'mastercard'
    if (/^3[47]/.test(cleanNumber)) return 'amex'
    if (/^6(?:011|5)/.test(cleanNumber)) return 'discover'
    
    return 'visa' // default
  }

  const formatCardNumber = (number: string) => {
    const cleaned = number.replace(/\s/g, '')
    const chunks = cleaned.match(/.{1,4}/g)
    return chunks ? chunks.join(' ') : ''
  }

  const handleAddPaymentMethod = () => {
    if (methodType === 'card') {
      Alert.alert(
        'Add Card',
        'Choose how to add your card:',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Scan Card', onPress: handleScanCard },
          { text: 'Enter Manually', onPress: () => setModalVisible(true) },
        ]
      )
    } else {
      setModalVisible(true)
    }
  }

  const handleSetDefault = (id: string) => {
    setPaymentMethods(methods => 
      methods.map(method => ({
        ...method,
        isDefault: method.id === id
      }))
    )
    Alert.alert('Success', 'Default payment method updated')
  }

  const handleDeleteMethod = (id: string) => {
    Alert.alert(
      'Delete Payment Method',
      'Are you sure you want to delete this payment method?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setPaymentMethods(methods => methods.filter(m => m.id !== id))
            Alert.alert('Success', 'Payment method deleted')
          },
        },
      ]
    )
  }

  const validateCard = () => {
    const cardNumber = formData.cardNumber.replace(/\s/g, '')
    
    // Luhn algorithm validation
    let sum = 0
    let isEven = false
    
    for (let i = cardNumber.length - 1; i >= 0; i--) {
      let digit = parseInt(cardNumber.charAt(i), 10)
      
      if (isEven) {
        digit *= 2
        if (digit > 9) {
          digit -= 9
        }
      }
      
      sum += digit
      isEven = !isEven
    }
    
    return sum % 10 === 0
  }

  const handleSavePaymentMethod = () => {
    if (methodType === 'card') {
      if (!formData.cardNumber || !formData.expiry || !formData.cvv || !formData.name) {
        Alert.alert('Error', 'Please fill all card details')
        return
      }
      
      const cardNumber = formData.cardNumber.replace(/\s/g, '')
      if (cardNumber.length < 16) {
        Alert.alert('Error', 'Invalid card number')
        return
      }
      
      if (!validateCard()) {
        Alert.alert('Error', 'Invalid card number')
        return
      }
      
      if (!/^\d{3,4}$/.test(formData.cvv)) {
        Alert.alert('Error', 'Invalid CVV')
        return
      }
      
      const cardType = detectCardType(cardNumber)
      const lastFour = cardNumber.slice(-4)
      
      const newMethod: PaymentMethod = {
        id: Date.now().toString(),
        type: 'card',
        name: getCardTypeName(cardType),
        lastFour: lastFour,
        cardType: cardType,
        expiry: formData.expiry,
        isDefault: paymentMethods.length === 0,
      }
      
      setPaymentMethods([...paymentMethods, newMethod])
    } else if (methodType === 'paypal') {
      if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
        Alert.alert('Error', 'Please enter a valid email')
        return
      }
      
      const newMethod: PaymentMethod = {
        id: Date.now().toString(),
        type: 'paypal',
        name: 'PayPal',
        email: formData.email,
        isDefault: paymentMethods.length === 0,
      }
      
      setPaymentMethods([...paymentMethods, newMethod])
    }
    
    Alert.alert('Success', 'Payment method added successfully')
    setModalVisible(false)
    resetForm()
  }

  const getCardTypeName = (type: string) => {
    const card = cardTypes.find(c => c.id === type)
    return card ? card.name : 'Card'
  }

  const getCardIcon = (type: string) => {
    const card = cardTypes.find(c => c.id === type)
    return card ? card.icon : icons.wallet
  }

  const resetForm = () => {
    setFormData({
      cardNumber: '',
      expiry: '',
      cvv: '',
      name: '',
      email: '',
      bankName: '',
      accountNumber: '',
      cardType: 'visa',
    })
  }

  const renderPaymentMethod = (method: PaymentMethod) => (
    <View key={method.id} className="bg-white rounded-xl p-4 mb-3 border border-gray-100">
      <View className="flex-row items-center justify-between">
        <View className="flex-row items-center">
          <Image 
            source={method.type === 'card' ? getCardIcon(method.cardType || 'visa') : icons.wallet}
            className="size-10"
          />
          <View className="ml-3">
            <Text className="font-rubik-bold">{method.name}</Text>
            <Text className="text-gray-600">
              {method.type === 'card' 
                ? `•••• ${method.lastFour} - Expires ${method.expiry}`
                : method.email}
            </Text>
          </View>
        </View>
        
        {method.isDefault && (
          <View className="bg-emerald-100 px-3 py-1 rounded-full">
            <Text className="text-emerald-700 text-xs font-rubik-medium">Default</Text>
          </View>
        )}
      </View>
      
      <View className="flex-row justify-between mt-4">
        <TouchableOpacity 
          className="flex-1 mr-2 bg-blue-50 py-2 rounded-lg"
          onPress={() => handleSetDefault(method.id)}
          disabled={method.isDefault}
        >
          <Text className={`text-center ${method.isDefault ? 'text-gray-400' : 'text-blue-600'} font-rubik-medium`}>
            {method.isDefault ? 'Default' : 'Set as Default'}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity 
          className="flex-1 ml-2 bg-red-50 py-2 rounded-lg"
          onPress={() => handleDeleteMethod(method.id)}
        >
          <Text className="text-center text-red-600 font-rubik-medium">Remove</Text>
        </TouchableOpacity>
      </View>
    </View>
  )

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="flex-row items-center justify-between px-6 py-4 bg-white border-b border-gray-100">
        <TouchableOpacity onPress={() => router.back()}>
          <Image source={icons.backArrow} className="size-6" />
        </TouchableOpacity>
        <Text className="text-xl font-rubik-bold">Payments</Text>
        <TouchableOpacity onPress={handleAddPaymentMethod}>
          <Text className="text-blue-600 font-rubik-bold text-xl">+</Text>
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 px-4 py-4">
        {/* Quick Scan Card */}
        <TouchableOpacity
          className="bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl p-4 mb-6"
          onPress={handleScanCard}
        >
          <View className="flex-row items-center justify-between">
            <View>
              <Text className="text-white font-rubik-bold text-lg">Quick Add Card</Text>
              <Text className="text-blue-100 text-sm mt-1">Scan your card with camera</Text>
            </View>
            <Image source={icons.wallet} className="size-8 tint-white" />
          </View>
        </TouchableOpacity>

        {/* Payment Methods */}
        <View className="mb-8">
          <Text className="font-rubik-bold text-lg mb-4">Payment Methods</Text>
          {paymentMethods.map(renderPaymentMethod)}
        </View>

        {/* Security Info */}
        <View className="bg-blue-50 rounded-xl p-4 mb-6">
          <View className="flex-row items-start">
            <Image source={icons.shield} className="size-5 mt-1 mr-3" />
            <View className="flex-1">
              <Text className="font-rubik-bold text-blue-800 mb-2">Secure Payment</Text>
              <Text className="text-blue-700 text-sm">
                • Your payment information is encrypted{"\n"}
                • We never store your CVV code{"\n"}
                • 256-bit SSL encryption for all transactions
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Add Payment Method Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => {
          setModalVisible(false)
          resetForm()
        }}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6 max-h-3/4">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-rubik-bold">Add Payment Method</Text>
              <TouchableOpacity onPress={() => {
                setModalVisible(false)
                resetForm()
              }}>
                <Image source={icons.backArrow} className="size-6" />
              </TouchableOpacity>
            </View>

            <ScrollView className="space-y-4">
              {/* Method Type Selection */}
              <View className="flex-row space-x-2 mb-4">
                {['card', 'paypal', 'bank'].map((type) => (
                  <TouchableOpacity
                    key={type}
                    className={`flex-1 py-3 rounded-xl border ${
                      methodType === type 
                        ? 'border-emerald-600 bg-emerald-50' 
                        : 'border-gray-200 bg-white'
                    }`}
                    onPress={() => setMethodType(type as any)}
                  >
                    <Text className={`text-center capitalize ${
                      methodType === type ? 'text-emerald-700 font-rubik-bold' : 'text-gray-600'
                    }`}>
                      {type}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {methodType === 'card' && (
                <>
                  {/* Card Type Selection */}
                  <View>
                    <Text className="font-rubik-medium mb-2">Card Type</Text>
                    <View className="flex-row space-x-2">
                      {cardTypes.map((card) => (
                        <TouchableOpacity
                          key={card.id}
                          className={`flex-1 items-center py-3 rounded-xl border ${
                            formData.cardType === card.id 
                              ? 'border-emerald-600 bg-emerald-50' 
                              : 'border-gray-200 bg-white'
                          }`}
                          onPress={() => setFormData({...formData, cardType: card.id})}
                        >
                          <Text className={`font-rubik-medium ${
                            formData.cardType === card.id ? 'text-emerald-700' : 'text-gray-600'
                          }`}>
                            {card.name}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>

                  <View>
                    <Text className="font-rubik-medium mb-2">Card Number *</Text>
                    <TextInput
                      className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200"
                      placeholder="1234 5678 9012 3456"
                      value={formatCardNumber(formData.cardNumber)}
                      onChangeText={(text) => setFormData({...formData, cardNumber: text.replace(/\s/g, '')})}
                      keyboardType="numeric"
                      maxLength={19}
                    />
                  </View>

                  <View className="flex-row space-x-3">
                    <View className="flex-1">
                      <Text className="font-rubik-medium mb-2">Expiry Date *</Text>
                      <TextInput
                        className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200"
                        placeholder="MM/YY"
                        value={formData.expiry}
                        onChangeText={(text) => {
                          let formatted = text.replace(/\D/g, '')
                          if (formatted.length > 2) {
                            formatted = formatted.slice(0, 2) + '/' + formatted.slice(2, 4)
                          }
                          setFormData({...formData, expiry: formatted})
                        }}
                        maxLength={5}
                      />
                    </View>
                    <View className="flex-1">
                      <Text className="font-rubik-medium mb-2">CVV *</Text>
                      <TextInput
                        className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200"
                        placeholder="123"
                        value={formData.cvv}
                        onChangeText={(text) => setFormData({...formData, cvv: text.replace(/\D/g, '')})}
                        keyboardType="numeric"
                        maxLength={4}
                        secureTextEntry
                      />
                    </View>
                  </View>

                  <View>
                    <Text className="font-rubik-medium mb-2">Name on Card *</Text>
                    <TextInput
                      className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200"
                      placeholder="John Doe"
                      value={formData.name}
                      onChangeText={(text) => setFormData({...formData, name: text})}
                      autoCapitalize="words"
                    />
                  </View>

                  <TouchableOpacity
                    className="flex-row items-center justify-center py-3"
                    onPress={handleScanCard}
                  >
                    <Image source={icons.wallet} className="size-5 mr-2" />
                    <Text className="text-blue-500 font-rubik-medium">Scan Card Instead</Text>
                  </TouchableOpacity>
                </>
              )}

              {methodType === 'paypal' && (
                <View>
                  <Text className="font-rubik-medium mb-2">PayPal Email *</Text>
                  <TextInput
                    className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200"
                    placeholder="email@example.com"
                    value={formData.email}
                    onChangeText={(text) => setFormData({...formData, email: text})}
                    keyboardType="email-address"
                    autoCapitalize="none"
                  />
                </View>
              )}

              {methodType === 'bank' && (
                <>
                  <View>
                    <Text className="font-rubik-medium mb-2">Bank Name *</Text>
                    <TextInput
                      className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200"
                      placeholder="Bank of America"
                      value={formData.bankName}
                      onChangeText={(text) => setFormData({...formData, bankName: text})}
                    />
                  </View>
                  <View>
                    <Text className="font-rubik-medium mb-2">Account Number *</Text>
                    <TextInput
                      className="bg-gray-50 rounded-xl px-4 py-3 border border-gray-200"
                      placeholder="1234567890"
                      value={formData.accountNumber}
                      onChangeText={(text) => setFormData({...formData, accountNumber: text})}
                      keyboardType="numeric"
                    />
                  </View>
                </>
              )}

              <TouchableOpacity
                className="bg-emerald-600 rounded-xl py-4 mt-6"
                onPress={handleSavePaymentMethod}
              >
                <Text className="text-white text-center font-rubik-bold text-lg">
                  Add Payment Method
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                className="bg-gray-100 rounded-xl py-4 mt-2"
                onPress={() => {
                  setModalVisible(false)
                  resetForm()
                }}
              >
                <Text className="text-gray-600 text-center font-rubik-medium">
                  Cancel
                </Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Card Scanning Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={scanModalVisible}
        onRequestClose={() => setScanModalVisible(false)}
      >
        <View className="flex-1 bg-black justify-center items-center">
          <View className="bg-white rounded-2xl p-8 items-center max-w-md">
            {scanning ? (
              <>
                <View className="size-20 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
                <Text className="text-xl font-rubik-bold mb-2">Scanning Card...</Text>
                <Text className="text-gray-600 text-center">
                  Position your card within the frame
                </Text>
              </>
            ) : (
              <>
                <Image source={icons.wallet} className="size-16 mb-4" />
                <Text className="text-xl font-rubik-bold mb-2">Scan Card</Text>
                <Text className="text-gray-600 text-center mb-6">
                  Hold your card steady and center it in the frame
                </Text>
                
                <View className="flex-row space-x-3">
                  <TouchableOpacity
                    className="flex-1 bg-gray-100 py-3 rounded-xl"
                    onPress={() => setScanModalVisible(false)}
                  >
                    <Text className="text-gray-600 text-center font-rubik-medium">
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity
                    className="flex-1 bg-emerald-600 py-3 rounded-xl"
                    onPress={handleScanCard}
                  >
                    <Text className="text-white text-center font-rubik-bold">
                      Retry
                    </Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  )
}

export default Payments