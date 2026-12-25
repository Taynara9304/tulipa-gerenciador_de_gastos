import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { ActivityIndicator, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { colors } from '../theme/theme';

import LoginScreen from '../screens/LoginScreen';
import RegisterScreen from '../screens/RegisterScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';
import HomeScreen from '../screens/HomeScreen';
import BillsScreen from '../screens/BillsScreen';
import AddBillScreen from '../screens/AddBillScreen';
import ExpensesScreen from '../screens/ExpensesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import CreateHouseStep1Screen from '../screens/CreateHouseStep1Screen';
import JoinHouseScreen from '../screens/JoinHouseScreen';
import QRCodeScannerScreen from '../screens/QRCodeScannerScreen';
import SimulatePurchaseScreen from '../screens/SimulatePurchaseScreen';
import AddSimulationItemScreen from '../screens/AddSimulationItemScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { height: 64, paddingBottom: 8, paddingTop: 6 },
        tabBarIcon: ({ focused, color, size }) => {
          let iconName = 'home';
          if (route.name === 'Início') iconName = focused ? 'home' : 'home-outline';
          if (route.name === 'Contas') iconName = focused ? 'receipt' : 'receipt-outline';
          if (route.name === 'Gastos') iconName = focused ? 'pie-chart' : 'pie-chart-outline';
          if (route.name === 'Perfil') iconName = focused ? 'person' : 'person-outline';
          return <Ionicons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Início" component={HomeScreen} />
      <Tab.Screen name="Contas" component={BillsScreen} />
      <Tab.Screen name="Gastos" component={ExpensesScreen} />
      <Tab.Screen name="Perfil" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator() {
  const { loading, user } = useApp();

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!user ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
          </>
        ) : (
          <>
            {/* Casa NÃO é mais obrigatória! Usuário entra direto no app */}
            <Stack.Screen name="MainTabs" component={MainTabs} />
            <Stack.Screen name="AddBill" component={AddBillScreen} />
            <Stack.Screen name="CreateHouseStep1" component={CreateHouseStep1Screen} />
            <Stack.Screen name="JoinHouse" component={JoinHouseScreen} />
            <Stack.Screen name="QRCodeScanner" component={QRCodeScannerScreen} />
            <Stack.Screen name="SimulatePurchase" component={SimulatePurchaseScreen} />
            <Stack.Screen name="AddSimulationItem" component={AddSimulationItemScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
