import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../store/authStore';

// Import screens (we'll create these next)
import OnboardingScreen from '../screens/OnboardingScreen';
import AuthScreen from '../screens/AuthScreen';
import HomeScreen from '../screens/HomeScreen';
import LibraryScreen from '../screens/LibraryScreen';
import RemindersScreen from '../screens/RemindersScreen';
import ProfileScreen from '../screens/ProfileScreen';
import AddItemScreen from '../screens/AddItemScreen';
import ItemDetailScreen from '../screens/ItemDetailScreen';
import ClaimPacketScreen from '../screens/ClaimPacketScreen';
import PaywallScreen from '../screens/PaywallScreen';

import { RootStackParamList, MainTabParamList } from '../types';

const RootStack = createStackNavigator<RootStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();

// Main Tab Navigator
function MainTabNavigator() {
  return (
    <MainTab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Library') {
            iconName = focused ? 'library' : 'library-outline';
          } else if (route.name === 'Reminders') {
            iconName = focused ? 'notifications' : 'notifications-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          } else {
            iconName = 'ellipse-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#4F46E5',
        tabBarInactiveTintColor: 'gray',
        headerShown: false,
      })}
    >
      <MainTab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ title: 'Timeline' }}
      />
      <MainTab.Screen 
        name="Library" 
        component={LibraryScreen} 
        options={{ title: 'Library' }}
      />
      <MainTab.Screen 
        name="Reminders" 
        component={RemindersScreen} 
        options={{ title: 'Reminders' }}
      />
      <MainTab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ title: 'Profile' }}
      />
    </MainTab.Navigator>
  );
}

// Root Navigator
export default function AppNavigator() {
  const { isAuthenticated } = useAuthStore();

  return (
    <NavigationContainer>
      <RootStack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {!isAuthenticated ? (
          // Auth flow
          <>
            <RootStack.Screen 
              name="Onboarding" 
              component={OnboardingScreen}
              options={{ gestureEnabled: false }}
            />
            <RootStack.Screen 
              name="Auth" 
              component={AuthScreen}
              options={{ gestureEnabled: false }}
            />
          </>
        ) : (
          // Main app flow
          <>
            <RootStack.Screen 
              name="Main" 
              component={MainTabNavigator}
              options={{ gestureEnabled: false }}
            />
            <RootStack.Screen 
              name="AddItem" 
              component={AddItemScreen}
              options={{
                headerShown: true,
                title: 'Add Item',
                headerStyle: {
                  backgroundColor: '#4F46E5',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            />
            <RootStack.Screen 
              name="ItemDetail" 
              component={ItemDetailScreen}
              options={{
                headerShown: true,
                title: 'Item Details',
                headerStyle: {
                  backgroundColor: '#4F46E5',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            />
            <RootStack.Screen 
              name="ClaimPacket" 
              component={ClaimPacketScreen}
              options={{
                headerShown: true,
                title: 'Claim Packet',
                headerStyle: {
                  backgroundColor: '#4F46E5',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            />
            <RootStack.Screen 
              name="Paywall" 
              component={PaywallScreen}
              options={{
                headerShown: true,
                title: 'Upgrade to Pro',
                headerStyle: {
                  backgroundColor: '#4F46E5',
                },
                headerTintColor: '#fff',
                headerTitleStyle: {
                  fontWeight: 'bold',
                },
              }}
            />
          </>
        )}
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
