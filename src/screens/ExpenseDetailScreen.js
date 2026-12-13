import { View, Text, StyleSheet, Button } from 'react-native';
import { useExpenses } from '../context/ExpensesContext';
import { getCategoryMeta } from '../data/categories';

export default function ExpenseDetailScreen({ route, navigation }) {
    const { id } = route.params;
    const { expenses } = useExpenses();

    const expense = expenses.find((item) => item.id === id);

    if (!expense) {
        return (
            <View style={styles.container}>
                <Text style={styles.titulo}>Gasto no encontrado</Text>
                <Text style={styles.notas}>No existe un gasto con el ID #{id}.</Text>
                <Button title="Volver" onPress={() => navigation.goBack()} />
            </View>
        );
    }

    const meta = getCategoryMeta(expense.category);
    const formattedDate = expense.createdAt
        ? new Date(expense.createdAt).toLocaleDateString('es-AR')
        : '';

    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>Detalle del Gasto</Text>
            <View style={styles.detalleContainer}>
                <Text style={styles.descripcion}>{expense.title}</Text>
                <Text style={styles.monto}>${Number(expense.amount).toLocaleString('es-AR')}</Text>
                <Text style={styles.dato}>
                    Categoría: {meta.icon} {meta.name}
                </Text>
                <Text style={styles.dato}>Fecha: {formattedDate}</Text>
                <Text style={styles.notas}>
                    Notas: {expense.notes || 'Sin notas adicionales'}
                </Text>
                <Button title="Volver" onPress={() => navigation.goBack()} />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#fffefe',
    },
    titulo: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#2c3e50',
    },
    detalleContainer: {
        backgroundColor: '#f8f9fa',
        padding: 18,
        borderRadius: 12,
        gap: 10,
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    descripcion: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0f172a',
    },
    monto: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#2ecc71',
    },
    dato: {
        fontSize: 16,
        color: '#334155',
    },
    notas: {
        fontSize: 15,
        color: '#475569',
        marginBottom: 12,
    },
});