const express = require('express');
const router = express.Router();
const wrapAsync = require('../utils/WrapAsyc.js');
const Listing = require('../models/listing.js');
const { isLoggedIn, isOwner, validateListing } = require('../middleware.js');
const listingController = require('../controllers/listing.js');
const multer = require('multer');
const { storage } = require('../cloudConfig.js');
const upload = multer({ storage });

router.route("/")
    .get(wrapAsync(listingController.index))
    .post(isLoggedIn, upload.single('image'), validateListing, wrapAsync(listingController.create));

//New Route
router.get('/new', isLoggedIn, wrapAsync (listingController.new));

router.route("/:id")
    .get(wrapAsync(listingController.show))
    .put(isLoggedIn, isOwner, upload.single('image'), validateListing, wrapAsync(listingController.update))
    .delete(isLoggedIn, isOwner, wrapAsync(listingController.delete));

// //Index Route
// router.get('/', wrapAsync (listingController.index));

// //Show Route
// router.get('/:id', wrapAsync (listingController.show));

// //Create Route
// router.post('/', isLoggedIn, validateListing, wrapAsync(listingController.create));

//Edit Route
router.get('/:id/edit', isLoggedIn, isOwner, wrapAsync (listingController.edit));

// //Update Route
// router.put('/:id', isLoggedIn, isOwner, validateListing, wrapAsync (listingController.update));

// //Delete Route
// router.delete('/:id', isLoggedIn, isOwner, wrapAsync (listingController.delete));

module.exports = router;