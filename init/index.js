require("dotenv").config({ path: "../.env" });
const mongoose = require('mongoose');
// const data = require('./data.js');
const Listing = require('../models/listing.js');
const initData = require("./data");
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

const Mongo_URL = 'mongodb://127.0.0.1:27017/wanderlust';
async function main() {
    await mongoose.connect(Mongo_URL);
}
main().then(() => {
    console.log('Connected to MongoDB');
}).catch((err) => {
    console.error('Error connecting to MongoDB:', err);
});

// const initDB = async () => {
//     await Listing.deleteMany({});

//     const newData = initData.data.map((obj) => ({
//         ...obj,
//         owner: '69e35fd97f0a722a868b6854'
//     }));

//     // Debug check (important)
//     newData.forEach((obj, i) => {
//         if (!obj.title) {
//             console.log("Missing title at index:", i, obj);
//         }
//     });

//     await Listing.insertMany(newData);

//     console.log("Data was initialized successfully");
// };

const initDB = async () => {
    await Listing.deleteMany({});

    const newData = [];

    for (let obj of initData.data) {

        let response = await geocodingClient.forwardGeocode({
            query: obj.location,
            limit: 1
        }).send();

        const geoData = response.body.features[0];

        if (!geoData) {
            console.log("Skipping:", obj.location);
            continue;
        }

        newData.push({
            ...obj,
            owner: '69e35fd97f0a722a868b6854',
            geometry: geoData.geometry // ✅ IMPORTANT
        });
    }

    await Listing.insertMany(newData);

    console.log("Data was initialized successfully");
};

initDB();