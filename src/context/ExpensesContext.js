import { createContext, useContext, useState } from 'react';

const ExpensesContext = createContext(null);

const SEED_EXPENSES = [
    {
        id: '1',
        title: 'Supermercado',
        amount: 25000,
        category: 'Alimentación',
        notes: 'Compra semanal de alimentos',
        createdAt: new Date().toISOString(),
    },
    {
        id: '2',
        title: 'Combustible',
        amount: 18000,
        category: 'Transporte',
        notes: 'Carga de nafta súper',
        createdAt: new Date().toISOString(),
    },
];

export function ExpensesProvider({ children }) {
    const [expenses, setExpenses] = useState(SEED_EXPENSES);
    const [isLoaded] = useState(true);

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

    return (
        <ExpensesContext.Provider
            value={{ expenses, isLoaded, addExpense, removeExpense }}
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