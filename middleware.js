const Listing = require("./models/listing");
const Review = require("./models/review.js");
const ExpressError = require("./utils/ExpressError");
const { listingSchema, reviewSchema } = require("./schema.js");

// for checking if user is logged in
module.exports.isLoggedIn = (req, res, next) => {
  if (!req.isAuthenticated()) {
    req.session.redirectUrl = req.originalUrl;
    req.flash("error", "You must be logged in to do that!");
    return res.redirect("/login");
  }
  next();
};

//for saving redirect url
module.exports.saveRedirectUrl = (req, res, next) => {
  if (req.session.redirectUrl) {
    res.locals.redirectUrl = req.session.redirectUrl;
  }
  next();
};

//for checking if user is owner of listing
module.exports.isOwner = async (req, res, next) => {
  let { id } = req.params;
  let listing = await Listing.findById(id);
  if (!listing.owner.equals(res.locals.currUser._id)) {
    req.flash("error", "You are not the owner of this listing!");
    return res.redirect(`/listings/${id}`);
  }
  next();
};

//for validate Listing
module.exports.validateListing = (req, res, next) => {
  // Validate the incoming request body against the listingSchema
  let { error } = listingSchema.validate(req.body);
  // If there is a validation error
  if (error) {
    // Collect all error messages into a single string
    let errorMsg = error.details.map((el) => el.message).join(",");
    // Throw a custom ExpressError with status 400 and the error message
    throw new ExpressError(400, errorMsg);
  } else {
    // If validation passes, continue to the next middleware or route handler
    next();
  }
};

// for validate Review
module.exports.validateReview = (req, res, next) => {
  // Validate the incoming request body against the listingSchema
  let { error } = reviewSchema.validate(req.body);

  // If there is a validation error
  if (error) {
    // Collect all error messages into a single string
    let errorMsg = error.details.map((el) => el.message).join(",");
    // Throw a custom ExpressError with status 400 and the error message
    throw new ExpressError(400, errorMsg);
  } else {
    // If validation passes, continue to the next middleware or route handler
    next();
  }
};

//for checking if user is author of review
module.exports.isReviewAuthor = async (req, res, next) => {
  let { id, reviewId } = req.params;
  let review = await Review.findById(reviewId);
  if (!review.author.equals(res.locals.currUser._id)) {
    req.flash("error", "You are not the author of this review!");
    return res.redirect(`/listings/${id}`);
  }
  next();
};
