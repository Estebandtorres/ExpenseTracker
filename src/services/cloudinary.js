const CLOUD_NAME = process.env.EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = process.env.EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export async function uploadReceipt(imageUri) {
    if (!CLOUD_NAME || !UPLOAD_PRESET) {
        throw new Error(
            'Faltan configurar EXPO_PUBLIC_CLOUDINARY_CLOUD_NAME o EXPO_PUBLIC_CLOUDINARY_UPLOAD_PRESET en el archivo .env'
        );
    }

    const formData = new FormData();
    formData.append('file', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'receipt.jpg',
    });
    formData.append('upload_preset', UPLOAD_PRESET);

    const response = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        {
            method: 'POST',
            body: formData,
        }
    );

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
            errorData?.error?.message ||
            'No se pudo subir el comprobante a Cloudinary.'
        );
    }

    const data = await response.json();
    return data.secure_url;
}

export function getReceiptThumbnail(url, width = 200) {
    if (!url || typeof url !== 'string' || !url.includes('/upload/')) {
        return url;
    }
    return url.replace('/upload/', `/upload/w_${width},q_auto/`);
}