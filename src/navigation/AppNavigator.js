import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeScreen, CalendarScreen, PrayerScreen, DuaScreen, SettingsScreen } from '../screens';
import { IconButton } from 'react-native-paper';

const Tab = createBottomTabNavigator();

export default function AppNavigator() {
    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                tabBarActiveTintColor: '#1B7D2D',
                tabBarInactiveTintColor: 'gray',
            })}
        >
            <Tab.Screen
                name="Accueil"
                component={HomeScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <IconButton icon="home" iconColor={color} size={size} />
                }}
            />
            <Tab.Screen
                name="Calendrier"
                component={CalendarScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <IconButton icon="calendar" iconColor={color} size={size} />
                }}
            />
            <Tab.Screen
                name="Prière"
                component={PrayerScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <IconButton icon="clock" iconColor={color} size={size} />
                }}
            />
            <Tab.Screen
                name="Dua"
                component={DuaScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <IconButton icon="book-open-variant" iconColor={color} size={size} />
                }}
            />
            <Tab.Screen
                name="Paramètres"
                component={SettingsScreen} // Changed from Parametres to Paramètres for display name, usually component name is ASCII
                options={{
                    tabBarIcon: ({ color, size }) => <IconButton icon="cog" iconColor={color} size={size} />
                }}
            />
        </Tab.Navigator>
    );
}
