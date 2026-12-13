export const CATEGORIES = [
    { id: 'alimentacion', name: 'Alimentación', color: '#2ecc71', icon: '🛒' },
    { id: 'transporte', name: 'Transporte', color: '#3498db', icon: '⛽' },
    { id: 'servicios', name: 'Servicios', color: '#9b59b6', icon: '💡' },
    { id: 'salud', name: 'Salud', color: '#e74c3c', icon: '💊' },
    { id: 'ocio', name: 'Ocio', color: '#f39c12', icon: '🎬' },
];

export function getCategoryMeta(categoryName) {
    return (
        CATEGORIES.find((cat) => cat.name === categoryName) || {
            id: 'otros',
            name: categoryName || 'Otros',
            color: '#64748b',
            icon: '📌',
        }
    );
}