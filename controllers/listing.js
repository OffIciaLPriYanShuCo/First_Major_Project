// const geocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const Listing = require('../models/listing');
const mbxGeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

module.exports.index = async (req, res, next) => {
    const allListings = await Listing.find({});
    res.render("listings/index.ejs", { allListings });
};

module.exports.new = async(req, res, next) => {
    console.log(req.user);
    res.render("listings/new.ejs");
};

module.exports.show = async (req, res, next) => {
    let { id } = req.params;
    const listing = await Listing.findById(id).populate({path:'reviews', populate: {path:'author'}}).populate('owner');
    if(!listing) {
        req.flash('error', 'Requested listing does not exist');
        return res.redirect('/listings');
    }
    console.log(listing);
    res.render("listings/show.ejs", { listing });
};

module.exports.create = async (req, res, next) => {
    // listingSchema.validate(req.body);
    // console.log(result);
    // if(result.error) {
    //     throw new ExpressError(400, result.error);
    // }

    // const { title, description, image, price, location, country } = req.body;
    let response = await geocodingClient.forwardGeocode({
        query: req.body.listing.location,
        limit: 1
      })
      .send()
    if (!response.body.features || response.body.features.length === 0) {
        req.flash("error", "Invalid location");
        return res.redirect("/listings/new");
    }

    let url = req.file.secure_url;
    if (!req.file) {
    req.flash("error", "Image is required");
    return res.redirect("/listings/new");
}
    let filename = req.file.public_id;
    console.log(url, "..", filename);

    const listing = new Listing(req.body.listing);

    // if(!newListing.title || !newListing.description || !newListing.price || !newListing.location || !newListing.country) {
    //     throw new ExpressError(400, "Required fields are missing");
    // }

    listing.owner = req.user._id;
    listing.image = {url, filename};
    listing.geometry = response.body.features[0].geometry;
    let saveListing = await listing.save();
    console.log(saveListing);
    req.flash('success', 'Successfully created a new listing!');
    console.log(listing);
    console.log(req.file);
    console.log(req.body);
    if (!response.body.features || response.body.features.length === 0) {
        req.flash("error", "Invalid location");
        return res.redirect("/listings/new");
    }
    console.log("REQ.FILE:", req.file);      // add this
    console.log("REQ.BODY:", req.body);      // add this
    res.redirect('/listings');
};

module.exports.edit = async (req, res, next) => {
    let { id } = req.params;
    const listing = await Listing.findById(id);
    if(!listing) {
        req.flash('error', 'Requested listing does not exist');
        return res.redirect('/listings');
    }
    let originalImageUrl = listing.image.url;
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/w_250");
    res.render("listings/edit.ejs", { listing, originalImageUrl });
};

module.exports.update = async (req, res, next) => {
    // if(!req.body.listing) {
    //     throw new ExpressError(400, "Invalid Data");
    // }
    let { id } = req.params;
    const updatedData = req.body.listing;
    const listing = await Listing.findByIdAndUpdate(id, updatedData, { new: true });
    if(typeof req.file !== 'undefined') {
        let url = req.file.secure_url;
        let filename = req.file.public_id;
        listing.image = {url, filename};
        await listing.save();
    }
    req.flash('success', 'Listing Updated!');
    console.log(req.body);
    res.redirect(`/listings/${id}`);
};

module.exports.delete = async (req, res, next) => {
    let { id } = req.params;
    let deletedListing = await Listing.findByIdAndDelete(id);
    console.log(deletedListing);
    req.flash('success', 'Listing Deleted!');
    res.redirect('/listings');
};