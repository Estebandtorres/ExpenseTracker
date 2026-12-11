import React from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';



export default function ExpenseDetailScreen({ route, navigation }) {
    const {descripcion, monto} = route.params;

    return (
        <View style={styles.container}>
            <Text style={styles.titulo}>Detalle del Gasto</Text>
            <View style={styles.detalleContainer}>
                <Text style={styles.descripcion}>Descripción: {descripcion}</Text>
                <Text style={styles.monto}>Monto: ${monto}</Text>
                <Button title="Volver" onPress={() => navigation.goBack()} />
            </View>
        </View>
    );
}
const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
    },
    titulo: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
    },
    detalleContainer: {
        backgroundColor: '#f0f0f0',
        padding: 15,
        borderRadius: 10,
    },
    descripcion: {
        fontSize: 18,
        marginBottom: 10,
    },
    monto: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#007AFF',
    },
});