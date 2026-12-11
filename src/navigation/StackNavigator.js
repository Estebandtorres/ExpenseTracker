import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import TabNavigator from './TabNavigator';
import NewExpenseModal from '../screens/NewExpenseModal';
import ExpenseDetailScreen from '../screens/ExpenseDetailScreen'; // 1. Importás la pantalla

const Stack = createNativeStackNavigator();

export default function StackNavigator() {
    return (
        <Stack.Navigator>
            <Stack.Screen
                name="MainTabs"
                component={TabNavigator}
                options={{ headerShown: false }}
            />

            <Stack.Screen
                name="NuevoGasto"
                component={NewExpenseModal}
                options={{
                    title: 'Agregar Nuevo Gasto',
                }}
            />

            <Stack.Screen
                name="ExpenseDetail"
                component={ExpenseDetailScreen}
                options={{
                    title: 'Detalle del Gasto',
                }}
            />
        </Stack.Navigator>
    );
}