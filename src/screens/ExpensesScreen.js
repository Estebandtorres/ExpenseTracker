import { View, Text, FlatList, StyleSheet, Button } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useExpenses } from '../context/ExpensesContext';
import { getCategoryMeta } from '../data/categories';

export default function ExpensesScreen() {
    const navigation = useNavigation();
    const { expenses } = useExpenses();

    const vistaGastos = ({ item }) => {
        const meta = getCategoryMeta(item.category);

        return (
            <View style={styles.itemContainer}>
                <View style={styles.itemInfo}>
                    <Text style={styles.descripcion}>{item.title}</Text>
                    <Text style={styles.categoria}>
                        {meta.icon} {meta.name}
                    </Text>
                    <Text style={styles.monto}>
                        ${Number(item.amount).toLocaleString('es-AR')}
                    </Text>
                </View>

                <Button
                    title="Ver"
                    color="#2c3e50"
                    onPress={() =>
                        navigation.navigate('ExpenseDetail', {
                            id: item.id,
                        })
                    }
                />
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>Mis Gastos</Text>

            <FlatList
                data={expenses}
                keyExtractor={(item) => item.id}
                renderItem={vistaGastos}
                contentContainerStyle={styles.lista}
                ListEmptyComponent={
                    <Text style={styles.emptyText}>Todavía no registraste gastos</Text>
                }
            />

            <View style={{ marginBottom: 15 }}>
                <Button
                    title="+ Añadir Gasto"
                    color="#2c3e50"
                    onPress={() => navigation.navigate('NuevoGasto')}
                />
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        width: '100%',
        padding: 20,
        backgroundColor: '#fffefe',
    },
    titulo: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        color: '#2c3e50',
        textAlign: 'center',
    },
    lista: {
        paddingBottom: 20,
        flexGrow: 1,
    },
    emptyText: {
        textAlign: 'center',
        color: '#64748b',
        fontSize: 16,
        marginTop: 32,
    },
    itemContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#f8f9fa',
        padding: 15,
        borderRadius: 10,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#e9ecef',
    },
    itemInfo: {
        flex: 1,
        gap: 4,
    },
    descripcion: {
        fontSize: 16,
        color: '#000000',
        fontWeight: '600',
    },
    categoria: {
        fontSize: 13,
        color: '#64748b',
    },
    monto: {
        fontSize: 16,
        color: '#2ecc71',
        fontWeight: 'bold',
    },
});