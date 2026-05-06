require('dotenv').config();

const cloudinary = require('cloudinary'); // ✅ pass the whole module, NOT .v2
const cloudinaryStorage = require('multer-storage-cloudinary');

cloudinary.v2.config({                   // ✅ config via .v2
    cloud_name: process.env.CLOUD_NAME,
    api_key: process.env.CLOUD_API_KEY,
    api_secret: process.env.CLOUD_API_SECRET
});

const storage = cloudinaryStorage({
    cloudinary: cloudinary,              // ✅ whole module, library will access .v2 itself
    folder: 'wanderlust_DEV',
    allowedFormats: ['jpeg', 'png', 'jpg'],
});

module.exports = { cloudinary: cloudinary.v2, storage }; // ✅ export .v2 for use elsewhere