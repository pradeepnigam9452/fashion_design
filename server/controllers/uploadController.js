const fs = require('fs');
const path = require('path');
const { cloudinary, isCloudinaryConfigured } = require('../config/cloudinary');
const ApiError = require('../utils/apiError');
const { asyncHandler } = require('../middleware/validateMiddleware');

const uploadBufferToCloudinary = (buffer, folder = 'maison') =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => {
        if (error) reject(error);
        else resolve(result.secure_url);
      }
    );
    stream.end(buffer);
  });

exports.uploadImages = asyncHandler(async (req, res) => {
  const files = req.files || (req.file ? [req.file] : []);
  if (!files.length) {
    throw new ApiError(400, 'Please select at least one image file to upload');
  }

  const urls = [];

  if (isCloudinaryConfigured()) {
    for (const file of files) {
      const url = await uploadBufferToCloudinary(file.buffer, 'maison-atelier');
      urls.push(url);
    }
  } else {
    // Local upload fallback stored in server/uploads
    const uploadDir = path.join(__dirname, '..', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    for (const file of files) {
      const ext = path.extname(file.originalname) || '.png';
      const safeName = `maison-${Date.now()}-${Math.floor(Math.random() * 10000)}${ext}`;
      const filePath = path.join(uploadDir, safeName);
      fs.writeFileSync(filePath, file.buffer);
      urls.push(`/uploads/${safeName}`);
    }
  }

  res.status(201).json({
    success: true,
    urls,
    url: urls[0],
  });
});
