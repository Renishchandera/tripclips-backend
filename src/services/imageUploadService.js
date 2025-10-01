// services/imageUploadService.js
const cloudinary = require('../config/cloudinary');
const stream = require('stream');

class ImageUploadService {
  
  // Upload image to Cloudinary
  static async uploadImage(file, folder = 'user_images') {
    try {
      // If file is a buffer (from multer)
      if (file.buffer) {
        return new Promise((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            {
              folder: folder,
              resource_type: 'image',
              transformation: [
                { quality: 'auto', fetch_format: 'auto' }
              ]
            },
            (error, result) => {
              if (error) reject(error);
              else resolve(result);
            }
          );

          const bufferStream = new stream.PassThrough();
          bufferStream.end(file.buffer);
          bufferStream.pipe(uploadStream);
        });
      }
      
      // If file is a base64 string (from frontend)
      if (typeof file === 'string' && file.startsWith('data:image')) {
        const result = await cloudinary.uploader.upload(file, {
          folder: folder,
          resource_type: 'image',
          transformation: [
            { quality: 'auto', fetch_format: 'auto' }
          ]
        });
        return result;
      }

      throw new Error('Invalid file format');
    } catch (error) {
      console.error('Image upload error:', error);
      throw error;
    }
  }

  // Upload avatar with specific transformations
  static async uploadAvatar(imageFile) {
    const result = await this.uploadImage(imageFile, 'user_avatars');
    
    // Apply avatar-specific transformations
    const avatarUrl = cloudinary.url(result.public_id, {
      transformation: [
        { width: 400, height: 400, crop: 'fill', gravity: 'face' },
        { quality: 'auto', fetch_format: 'auto' }
      ]
    });

    return {
      url: avatarUrl,
      publicId: result.public_id,
      originalUrl: result.secure_url
    };
  }

  // Upload banner with specific transformations
  static async uploadBanner(imageFile) {
    const result = await this.uploadImage(imageFile, 'user_banners');
    
    // Apply banner-specific transformations
    const bannerUrl = cloudinary.url(result.public_id, {
      transformation: [
        { width: 1200, height: 400, crop: 'fill' },
        { quality: 'auto', fetch_format: 'auto' }
      ]
    });

    return {
      url: bannerUrl,
      publicId: result.public_id,
      originalUrl: result.secure_url
    };
  }

  // Delete image from Cloudinary
  static async deleteImage(publicId) {
    try {
      if (!publicId) return;
      
      const result = await cloudinary.uploader.destroy(publicId);
      return result;
    } catch (error) {
      console.error('Image deletion error:', error);
      throw error;
    }
  }

  // Delete old images when updating
  static async cleanupOldImages(user, newAvatarPublicId = null, newBannerPublicId = null) {
    try {
      // Delete old avatar if it exists and is being replaced
      if (user.avatarPublicId && user.avatarPublicId !== newAvatarPublicId) {
        await this.deleteImage(user.avatarPublicId);
      }

      // Delete old banner if it exists and is being replaced
      if (user.bannerPublicId && user.bannerPublicId !== newBannerPublicId) {
        await this.deleteImage(user.bannerPublicId);
      }
    } catch (error) {
      console.error('Cleanup error:', error);
      // Don't throw error here - we don't want to fail the main operation
    }
  }
}

module.exports = ImageUploadService;