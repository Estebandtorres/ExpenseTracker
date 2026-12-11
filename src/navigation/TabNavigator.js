import React from 'react';
import Ionicons from '@react-native-vector-icons/ionicons'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';


import HomeScreen from '../screens/HomeScreen';
import ExpensesScreen from '../screens/ExpensesScreen';

const Tab = createBottomTabNavigator();

export default function TabNavigator() {
    return (
        <Tab.Navigator screenOptions={({ route }) => ({
            tabBarIcon: ({ focused, color, size }) => {
                let iconName;

                if (route.name === 'Inicio') {
                    iconName = focused ? 'home' : 'home-outline';
                } else if (route.name === 'ListaGastos') {
                    iconName = focused ? 'wallet' : 'wallet-outline';
                }

                return <Ionicons name={iconName} size={size} color={color} />;
            },
            tabBarActiveTintColor: '#2ecc71',
            tabBarInactiveTintColor: '#95a5a6',
        })}
        >
            <Tab.Screen
                name="Inicio"
                component={HomeScreen}
            />

            <Tab.Screen
                name="ListaGastos"
                component={ExpensesScreen}
                options={{ title: 'Mis Gastos' }}
            />
        </Tab.Navigator>
    );
}