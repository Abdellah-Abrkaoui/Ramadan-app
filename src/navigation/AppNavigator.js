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
                name="Home"
                component={HomeScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <IconButton icon="home" iconColor={color} size={size} />
                }}
            />
            <Tab.Screen
                name="Calendar"
                component={CalendarScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <IconButton icon="calendar" iconColor={color} size={size} />
                }}
            />
            <Tab.Screen
                name="Prayer"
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
                name="Settings"
                component={SettingsScreen}
                options={{
                    tabBarIcon: ({ color, size }) => <IconButton icon="cog" iconColor={color} size={size} />
                }}
            />
        </Tab.Navigator>
    );
}
