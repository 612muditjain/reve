const cloudinary = require('../config/cloudinary');

/**
 * Upload a buffer to Cloudinary.
 * @param {Buffer} buffer
 * @param {Object} options — { folder, publicId, transformation }
 * @returns {Promise<{ url, publicId, width, height, format }>}
 */
async function uploadBuffer(buffer, options = {}) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder || 'yumantra/tarot',
        public_id: options.publicId,
        resource_type: 'image',
        overwrite: true,
        transformation: options.transformation || [
          { width: 800, height: 1200, crop: 'fill', gravity: 'center' },
          { quality: 'auto:good', fetch_format: 'auto' },
        ],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          width: result.width,
          height: result.height,
          format: result.format,
          bytes: result.bytes,
        });
      }
    );
    uploadStream.end(buffer);
  });
}

async function deleteImage(publicId) {
  if (!publicId) return null;
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result;
  } catch (err) {
    console.error('[Cloudinary] delete error:', err.message);
    return null;
  }
}

module.exports = { uploadBuffer, deleteImage };