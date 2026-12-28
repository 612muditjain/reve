const { analyzePalmWithGemini } = require('../services/palmistry.service');

/**
 * @desc    Scan and analyze palm image using Gemini Vision & Swiss Ephemeris
 * @route   POST /api/v1/palm/scan
 * @access  Public / Token-Free
 */
exports.scanPalm = async (req, res, next) => {
  try {
    const { image, imageBase64 } = req.body;

    const palmImage = image || imageBase64;
    if (!palmImage) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a palm image (base64 string) to analyze.',
      });
    }

    let mimeType = 'image/jpeg';
    if (palmImage.startsWith('data:image/png')) {
      mimeType = 'image/png';
    } else if (palmImage.startsWith('data:image/webp')) {
      mimeType = 'image/webp';
    }

    console.log('✋ Processing Palm Scan...');

    const result = await analyzePalmWithGemini({
      imageBase64: palmImage,
      mimeType,
    });

    result.uploadedImage = palmImage;

    res.status(200).json({
      success: true,
      message: 'Palm reading analyzed successfully via Gemini AI & Swiss Ephemeris.',
      data: result,
    });
  } catch (error) {
    console.error('Palm reading controller error:', error.message);
    if (error.statusCode === 503) {
      return res.status(503).json({
        success: false,
        statusCode: 503,
        message: error.message,
      });
    }
    next(error);
  }
};
