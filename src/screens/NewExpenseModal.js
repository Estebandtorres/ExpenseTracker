import { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    Button,
    Alert,
    ScrollView,
    Image,
    Linking,
    ActivityIndicator,
    StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { useExpenses } from '../context/ExpensesContext';
import { CATEGORIES } from '../data/categories';

async function optimizeImage(uri, width) {
    const ctx = ImageManipulator.manipulate(uri);
    if (width && width > 1200) {
        ctx.resize({ width: 1200 });
    }
    const rendered = await ctx.renderAsync();
    const optimized = await rendered.saveAsync({
        compress: 0.6,
        format: SaveFormat.JPEG,
    });
    return optimized.uri;
}

export default function NewExpenseModal() {
    const navigation = useNavigation();
    const { addExpense } = useExpenses();

    const [title, setTitle] = useState('');
    const [amount, setAmount] = useState('');
    const [category, setCategory] = useState(CATEGORIES[0].name);
    const [notes, setNotes] = useState('');
    const [receiptUri, setReceiptUri] = useState(null);
    const [isOptimizing, setIsOptimizing] = useState(false);

    const processSelectedAsset = async (asset) => {
        try {
            setIsOptimizing(true);
            const optimizedUri = await optimizeImage(asset.uri, asset.width);
            setReceiptUri(optimizedUri);
        } catch (error) {
            console.error('Error al optimizar la imagen:', error);
            Alert.alert(
                'Error con la imagen',
                'No se pudo procesar la fotografía seleccionada. Intentá nuevamente.'
            );
        } finally {
            setIsOptimizing(false);
        }
    };

    const launchDeviceCamera = async () => {
        const { status, canAskAgain } =
            await ImagePicker.requestCameraPermissionsAsync();

        if (status !== 'granted') {
            const buttons = [
                {
                    text: 'Elegir de la galería',
                    onPress: handlePickFromGallery,
                },
            ];

            if (!canAskAgain) {
                buttons.push({
                    text: 'Abrir ajustes',
                    onPress: () => Linking.openSettings(),
                });
            }

            buttons.push({ text: 'Continuar sin foto', style: 'cancel' });

            Alert.alert(
                'Permiso de cámara denegado',
                'Sin acceso a la cámara podés elegir el comprobante desde tu galería, habilitar el permiso en los ajustes del teléfono o guardar el gasto sin foto.',
                buttons
            );
            return;
        }

        const result = await ImagePicker.launchCameraAsync({
            mediaTypes: ['images'],
            quality: 0.8,
        });

        if (result.canceled || !result.assets?.length) return;
        await processSelectedAsset(result.assets[0]);
    };

    const handleTakePhoto = async () => {
        const currentPermission = await ImagePicker.getCameraPermissionsAsync();

        if (currentPermission.granted) {
            await launchDeviceCamera();
            return;
        }

        Alert.alert(
            'Acceso a la cámara',
            'ExpenseTracker necesita usar la cámara para fotografiar el ticket o comprobante de tu gasto.',
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Continuar', onPress: launchDeviceCamera },
            ]
        );
    };

    const handlePickFromGallery = async () => {
        const result = await ImagePicker.launchImageLibraryAsync({
            mediaTypes: ['images'],
            quality: 0.8,
        });

        if (result.canceled || !result.assets?.length) return;
        await processSelectedAsset(result.assets[0]);
    };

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

            <Text style={styles.label}>Comprobante (opcional)</Text>
            {!receiptUri ? (
                <View style={styles.captureButtonsRow}>
                    <TouchableOpacity
                        style={styles.captureBtn}
                        onPress={handleTakePhoto}
                        disabled={isOptimizing}
                    >
                        <Text style={styles.captureBtnText}>📷 Fotografiar comprobante</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[styles.captureBtn, styles.galleryBtn]}
                        onPress={handlePickFromGallery}
                        disabled={isOptimizing}
                    >
                        <Text style={styles.galleryBtnText}>🖼️ Elegir de la galería</Text>
                    </TouchableOpacity>
                </View>
            ) : (
                <View style={styles.previewContainer}>
                    <Image
                        source={{ uri: receiptUri }}
                        style={styles.previewImage}
                        resizeMode="cover"
                    />
                    <View style={styles.previewActions}>
                        <TouchableOpacity
                            style={styles.previewActionBtn}
                            onPress={handleTakePhoto}
                        >
                            <Text style={styles.previewActionText}>🔄 Volver a tomar</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.previewActionBtn, styles.removeBtn]}
                            onPress={() => setReceiptUri(null)}
                        >
                            <Text style={styles.removeBtnText}>🗑️ Quitar foto</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            )}

            {isOptimizing && (
                <View style={styles.optimizingRow}>
                    <ActivityIndicator size="small" color="#2ecc71" />
                    <Text style={styles.optimizingText}>Optimizando imagen...</Text>
                </View>
            )}

            <View style={styles.actions}>
                <Button
                    title="Guardar Gasto"
                    color="#2ecc71"
                    onPress={handleGuardar}
                    disabled={isOptimizing}
                />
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
    captureButtonsRow: {
        gap: 10,
        marginBottom: 16,
    },
    captureBtn: {
        paddingVertical: 14,
        paddingHorizontal: 16,
        borderRadius: 12,
        backgroundColor: '#eff6ff',
        borderWidth: 1.5,
        borderColor: '#93c5fd',
        alignItems: 'center',
    },
    captureBtnText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#1d4ed8',
    },
    galleryBtn: {
        backgroundColor: '#f8fafc',
        borderColor: '#cbd5e1',
    },
    galleryBtnText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#334155',
    },
    previewContainer: {
        marginBottom: 16,
        borderRadius: 12,
        overflow: 'hidden',
        borderWidth: 1.5,
        borderColor: '#cbd5e1',
        backgroundColor: '#f8fafc',
    },
    previewImage: {
        width: '100%',
        height: 200,
        backgroundColor: '#e2e8f0',
    },
    previewActions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        padding: 10,
        gap: 10,
    },
    previewActionBtn: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 8,
        backgroundColor: '#e2e8f0',
        alignItems: 'center',
    },
    previewActionText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#1e293b',
    },
    removeBtn: {
        backgroundColor: '#fee2e2',
    },
    removeBtnText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#991b1b',
    },
    optimizingRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        marginBottom: 12,
    },
    optimizingText: {
        fontSize: 14,
        color: '#64748b',
    },
    actions: {
        gap: 10,
        marginTop: 8,
    },
});