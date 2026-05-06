const Review = require('../models/review');
const Listing = require('../models/listing');

module.exports.createReview = async (req, res, next) => {
    let listing = await Listing.findById(req.params.id);
    let newReview = new Review(req.body.review);
    newReview.author = req.user._id;
    console.log(newReview);
    listing.reviews.push(newReview);

    await newReview.save();
    await listing.save();

    req.flash('success', 'Successfully created a new review!');
    
    res.redirect(`/listings/${listing._id}`);
};

module.exports.delete = async (req, res, next) => {
    let { id, reviewId } = req.params;
    await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
    let deletedReview = await Review.findByIdAndDelete(reviewId);
    console.log(deletedReview);
    req.flash('success', 'Review Deleted!');
    res.redirect(`/listings/${id}`);
};