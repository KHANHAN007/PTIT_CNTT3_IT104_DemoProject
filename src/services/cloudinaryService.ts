// Cloudinary service for uploading images
export const cloudinaryService = {
    async uploadImage(file: File): Promise<string> {
        const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || 'dyqvxjcfp';
        const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || 'TeamManagement';

        console.log('Cloudinary Config:', { cloudName, uploadPreset });

        const formData = new FormData();
        formData.append('file', file);
        formData.append('upload_preset', uploadPreset);

        try {
            const response = await fetch(
                `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
                {
                    method: 'POST',
                    body: formData,
                }
            );

            console.log('Cloudinary Response Status:', response.status);

            if (!response.ok) {
                const errorData = await response.text();
                console.error('Cloudinary Error:', errorData);
                throw new Error(`Upload failed: ${response.status} - ${errorData}`);
            }

            const data = await response.json();
            console.log('Cloudinary Success:', data);
            return data.secure_url;
        } catch (error) {
            console.error('Error uploading to Cloudinary:', error);
            throw new Error('Không thể upload ảnh. Vui lòng thử lại.');
        }
    },

    // Mock upload for demo purposes
    async mockUploadImage(_file: File): Promise<string> {
        // Simulate upload delay
        await new Promise(resolve => setTimeout(resolve, 1000));

        // Return a mock Cloudinary URL
        const timestamp = Date.now();
        return `https://res.cloudinary.com/demo/image/upload/v${timestamp}/user_avatars/avatar_${timestamp}.jpg`;
    }
};