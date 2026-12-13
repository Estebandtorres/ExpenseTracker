import { createContext, useContext, useState, useEffect } from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const EXPENSES_STORAGE_KEY = '@expensetracker/expenses';
const SETTINGS_STORAGE_KEY = '@expensetracker/settings';

const DEFAULT_SETTINGS = {
    notifications: true,
    darkMode: false,
};

const ExpensesContext = createContext(null);

export function ExpensesProvider({ children }) {
    const [expenses, setExpenses] = useState([]);
    const [settings, setSettings] = useState(DEFAULT_SETTINGS);
    const [isLoaded, setIsLoaded] = useState(false);

    // 1. Hidratación inicial desde AsyncStorage
    useEffect(() => {
        const hydrateStorage = async () => {
            try {
                const [storedExpenses, storedSettings] = await Promise.all([
                    AsyncStorage.getItem(EXPENSES_STORAGE_KEY),
                    AsyncStorage.getItem(SETTINGS_STORAGE_KEY),
                ]);

                if (storedExpenses) {
                    const parsedExpenses = JSON.parse(storedExpenses);
                    if (Array.isArray(parsedExpenses)) {
                        setExpenses(parsedExpenses);
                    }
                }

                if (storedSettings) {
                    const parsedSettings = JSON.parse(storedSettings);
                    if (parsedSettings && typeof parsedSettings === 'object') {
                        setSettings({ ...DEFAULT_SETTINGS, ...parsedSettings });
                    }
                }
            } catch (error) {
                console.error('Error al hidratar datos desde AsyncStorage:', error);
            } finally {
                setIsLoaded(true);
            }
        };

        hydrateStorage();
    }, []);

    // 2. Persistencia de gastos (bloqueada hasta que isLoaded sea true)
    useEffect(() => {
        if (!isLoaded) return;

        const persistExpenses = async () => {
            try {
                await AsyncStorage.setItem(
                    EXPENSES_STORAGE_KEY,
                    JSON.stringify(expenses)
                );
            } catch (error) {
                console.error('Error al guardar gastos en AsyncStorage:', error);
            }
        };

        persistExpenses();
    }, [expenses, isLoaded]);

    // 3. Persistencia de ajustes (bloqueada hasta que isLoaded sea true)
    useEffect(() => {
        if (!isLoaded) return;

        const persistSettings = async () => {
            try {
                await AsyncStorage.setItem(
                    SETTINGS_STORAGE_KEY,
                    JSON.stringify(settings)
                );
            } catch (error) {
                console.error('Error al guardar ajustes en AsyncStorage:', error);
            }
        };

        persistSettings();
    }, [settings, isLoaded]);

    const addExpense = (data) => {
        const newExpense = {
            id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
            title: data.title,
            amount: Number(data.amount),
            category: data.category,
            notes: data.notes || '',
            createdAt: new Date().toISOString(),
        };
        setExpenses((prev) => [newExpense, ...prev]);
    };

    const removeExpense = (id) => {
        setExpenses((prev) => prev.filter((expense) => expense.id !== id));
    };

    const updateSettings = (partialSettings) => {
        setSettings((prev) => ({ ...prev, ...partialSettings }));
    };

    if (!isLoaded) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#2ecc71" />
                <Text style={styles.loadingText}>Cargando tus datos...</Text>
            </View>
        );
    }

    return (
        <ExpensesContext.Provider
            value={{
                expenses,
                isLoaded,
                addExpense,
                removeExpense,
                settings,
                updateSettings,
            }}
        >
            {children}
        </ExpensesContext.Provider>
    );
}

export function useExpenses() {
    const context = useContext(ExpensesContext);
    if (!context) {
        throw new Error('useExpenses debe usarse dentro de un ExpensesProvider');
    }
    return context;
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#fffefe',
        gap: 12,
    },
    loadingText: {
        fontSize: 16,
        color: '#64748b',
    },
});