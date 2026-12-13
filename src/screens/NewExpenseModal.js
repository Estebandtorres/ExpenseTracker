import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Button,
    Alert,
    ScrollView,
    StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useExpenses } from '../context/ExpensesContext';
import { CATEGORIES } from '../data/categories';

export default function NewExpenseModal() {
    const navigation = useNavigation();
    const { addExpense } = useExpenses();

    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState(CATEGORIES[0].name);
    const [notes, setNotes] = useState('');

    const handleGuardar = () => {
        const cleanTitle = title.trim();
        const numericAmount = Number(String(amount).replace(',', '.'));

        if (!cleanTitle) {
            Alert.alert('Campo obligatorio', 'Ingresá el nombre del gasto.');
            return;
        }

        if (Number.isNaN(numericAmount) || numericAmount <= 0) {
            Alert.alert('Monto inválido', 'El monto debe ser un número mayor a 0.');
            return;
        }

        addExpense({
            title: cleanTitle,
            amount: numericAmount,
            category,
            notes: notes.trim(),
        });

        navigation.goBack();
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text style={styles.label}>Nombre del gasto</Text>
            <TextInput
                style={styles.input}
                placeholder="Ej. Supermercado"
                value={title}
                onChangeText={setTitle}
            />

            <Text style={styles.label}>Monto ($)</Text>
            <TextInput
                style={styles.input}
                placeholder="Ej. 25000"
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
            />

            <Text style={styles.label}>Categoría</Text>
            <View style={styles.categoriesWrapper}>
                {CATEGORIES.map((cat) => {
                    const isSelected = category === cat.name;
                    return (
                        <TouchableOpacity
                            key={cat.id}
                            style={[styles.chip, isSelected && styles.chipSelected]}
                            onPress={() => setCategory(cat.name)}
                        >
                            <Text
                                style={[styles.chipText, isSelected && styles.chipTextSelected]}
                            >
                                {cat.icon} {cat.name}
                            </Text>
                        </TouchableOpacity>
                    );
                })}
            </View>

            <Text style={styles.label}>Notas (opcional)</Text>
            <TextInput
                style={styles.input}
                placeholder="Ej. Compra semanal"
                value={notes}
                onChangeText={setNotes}
            />

            <View style={styles.actions}>
                <Button title="Guardar Gasto" color="#2ecc71" onPress={handleGuardar} />
                <Button
                    title="Cancelar"
                    color="#64748b"
                    onPress={() => navigation.goBack()}
                />
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#fffefe',
    },
    label: {
        fontSize: 15,
        fontWeight: '600',
        color: '#2c3e50',
        marginBottom: 6,
    },
    input: {
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        marginBottom: 16,
        backgroundColor: '#ffffff',
        fontSize: 16,
    },
    categoriesWrapper: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 16,
    },
    chip: {
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 999,
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        backgroundColor: '#f8fafc',
    },
    chipSelected: {
        backgroundColor: '#dcfce7',
        borderColor: '#2ecc71',
    },
    chipText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
    },
    chipTextSelected: {
        color: '#166534',
    },
    actions: {
        gap: 10,
        marginTop: 8,
    },
});