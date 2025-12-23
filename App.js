import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Ionicons } from '@expo/vector-icons';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './config/firebase';

import LoginScreen from './screens/Auth/LoginScreen';
import RegisterScreen from './screens/Auth/RegisterScreen';
import EventsFeedScreen from './screens/Events/EventsFeedScreen';
import EventDetailsScreen from './screens/Events/EventDetailsScreen';
import CreateEventScreen from './screens/Events/CreateEventScreen';
import MyEventsScreen from './screens/Events/MyEventsScreen';
import ProfileScreen from './screens/Profile/ProfileScreen';

import { AuthProvider } from './context/AuthContext';
import { EventsProvider } from './context/EventsContext';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();
const AuthStack = createStackNavigator();

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

function EventsStackNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="EventsFeed" 
        component={EventsFeedScreen}
        options={{ title: 'Campus Events' }}
      />
      <Stack.Screen 
        name="EventDetails" 
        component={EventDetailsScreen}
        options={{ title: 'Event Details' }}
      />
    </Stack.Navigator>
  );
}

function MainTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Events') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Create') {
            iconName = focused ? 'add-circle' : 'add-circle-outline';
          } else if (route.name === 'MyEvents') {
            iconName = focused ? 'bookmark' : 'bookmark-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: '#6366f1',
        tabBarInactiveTintColor: 'gray',
      })}
    >
      <Tab.Screen 
        name="Events" 
        component={EventsStackNavigator}
        options={{ headerShown: false }}
      />
      <Tab.Screen 
        name="Create" 
        component={CreateEventScreen}
        options={{ title: 'Create Event' }}
      />
      <Tab.Screen 
        name="MyEvents" 
        component={MyEventsScreen}
        options={{ title: 'My Events' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen}
      />
    </Tab.Navigator>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  if (loading) {
    return null;
  }

  return (
    <AuthProvider>
      <EventsProvider>
        <NavigationContainer>
          {user ? <MainTabNavigator /> : <AuthNavigator />}
        </NavigationContainer>
      </EventsProvider>
    </AuthProvider>
  );
}