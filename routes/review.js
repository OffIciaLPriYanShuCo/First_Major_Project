const express = require('express');
const router = express.Router({ mergeParams: true });
const wrapAsync = require('../utils/WrapAsyc.js');
const Review = require('../models/review.js');
const Listing = require('../models/listing.js');
const ExpressError = require('../utils/ExpressError.js');
const { isLoggedIn, validateReview, isreviewAuthor } = require('../middleware.js');

const reviewController = require('../controllers/review.js');

//Review 
//Post Route
router.post('/', isLoggedIn, validateReview, wrapAsync (reviewController.createReview));

//Delete Review Route
router.delete('/:reviewId', isLoggedIn, isreviewAuthor, wrapAsync (reviewController.delete));

module.exports = router;