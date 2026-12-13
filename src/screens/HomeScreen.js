import { View, Text, StyleSheet } from 'react-native';
import { useExpenses } from '../context/ExpensesContext';

export default function HomeScreen() {
    const { expenses } = useExpenses();

    const totalGastos = expenses.reduce(
        (acc, item) => acc + Number(item.amount),
        0
    );

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Expense Tracker</Text>
            <Text style={styles.subtitle}>¡Te damos la bienvenida!</Text>
            <Text style={styles.description}>
                La herramienta perfecta para registrar, organizar y mantener el control
                de todos tus gastos diarios.
            </Text>

            <View style={styles.summaryCard}>
                <Text style={styles.summaryLabel}>
                    Total registrado ({expenses.length} movimientos)
                </Text>
                <Text style={styles.summaryAmount}>
                    ${totalGastos.toLocaleString('es-AR')}
                </Text>

                {expenses.length === 0 && (
                    <Text style={styles.emptyText}>Todavía no registraste gastos</Text>
                )}
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fffefe',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    title: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#2c3e50',
        marginBottom: 12,
    },
    subtitle: {
        fontSize: 18,
        fontWeight: '600',
        color: '#34495e',
        marginBottom: 10,
    },
    description: {
        fontSize: 15,
        textAlign: 'center',
        color: '#7f8c8d',
        marginBottom: 24,
    },
    summaryCard: {
        width: '100%',
        backgroundColor: '#f8f9fa',
        borderRadius: 12,
        padding: 18,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    summaryLabel: {
        fontSize: 14,
        color: '#64748b',
        marginBottom: 6,
    },
    summaryAmount: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#2ecc71',
    },
    emptyText: {
        marginTop: 10,
        fontSize: 14,
        color: '#64748b',
    },
});