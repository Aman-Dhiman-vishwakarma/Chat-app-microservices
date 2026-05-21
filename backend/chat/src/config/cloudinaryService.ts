import cloudinary from './cloudinary.js';
import { Readable } from 'stream';

export interface ImageUploadResponse {
  success: boolean;
  message: string;
  data?: {
    public_id: string;
    secure_url: string;
    width: number;
    height: number;
    format: string;
    resource_type: string;
  };
  error?: string;
}



export const uploadImageToCloudinary = async (
  buffer: Buffer,
  public_id?: string,
  folder: string = 'uploads'
): Promise<ImageUploadResponse> => {
  try {
    return await new Promise((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder,
           ...(public_id && { public_id }),
          transformation: [
            { width: 1000, height: 1000, crop: 'limit' },
            { quality: 'auto' },
            { fetch_format: 'auto' }
          ],
        },
        (error, result) => {
          if (error) {
            console.error('Cloudinary upload error:', error);
            resolve({
              success: false,
              message: 'Image upload failed',
              error: error.message,
            });
          } else if (result) {
            resolve({
              success: true,
              message: 'Image uploaded successfully',
              data: {
                public_id: result.public_id,
                secure_url: result.secure_url!,
                width: result.width!,
                height: result.height!,
                format: result.format!,
                resource_type: result.resource_type!,
              },
            });
          }
        }
      );

      const stream = Readable.from(buffer);
      stream.pipe(uploadStream);
    });
  } catch (error) {
    return {
      success: false,
      message: 'Server error during upload',
      error: (error as Error).message,
    };
  }
};

export const deleteImageFromCloudinary = async (
  public_id: string
): Promise<ImageUploadResponse> => {
  try {
    const result = await cloudinary.uploader.destroy(public_id);
    
    if (result.result === 'ok') {
      return {
        success: true,
        message: 'Image deleted successfully',
      };
    }
    
    return {
      success: false,
      message: 'Failed to delete image',
    };
  } catch (error) {
    return {
      success: false,
      message: 'Error deleting image',
      error: (error as Error).message,
    };
  }
};