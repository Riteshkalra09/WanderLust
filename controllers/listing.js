const Listing = require("../models/listing");
const mbxGeocoding = require("@mapbox/mapbox-sdk/services/geocoding"); //import mapbox sdk
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxGeocoding({ accessToken: mapToken });

// get all listings / index route
module.exports.index = async (req, res) => {
  const { category, search } = req.query;

  let filter = {};
  if (category) {
    filter.category = category;
  }

  // Validate and filter by search query
  if (search) {
    filter.$or = [
      { location: { $regex: search, $options: "i" } }, // Search in location
      { country: { $regex: search, $options: "i" } }, // Search in country
      { title: { $regex: search, $options: "i" } }, // Search in title
      { description: { $regex: search, $options: "i" } }, // Search in description
    ];
  }

  const allListings = await Listing.find(filter);
  return res.render("listings/index.ejs", {
    listings: allListings,
    searchQuery: search || "",
    selectedCategory: category || "",
  });
};

// new listing form
module.exports.renderNewForm = (req, res) => {
  return res.render("listings/new.ejs");
};

// show route for a specific listing
module.exports.showListing = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id)
    .populate({ path: "reviews", populate: { path: "author" } })
    .populate("owner");
  if (!listing) {
    req.flash("error", "Listing is not found");
    return res.redirect("/listings");
  }
  console.log(listing);
  return res.render("listings/show.ejs", { listing });
};

// create listing route/ post route
module.exports.createNewListing = async (req, res, next) => {
  let response = await geocodingClient
    .forwardGeocode({
      query: req.body.location,
      limit: 1,
    })
    .send();

  let url = req.file.path;
  let filename = req.file.filename;

  let { title, description, image, price, location, country, category } =
    req.body;
  let listing = {
    title,
    description,
    image,
    price,
    location,
    country,
    category,
  };

  let newListing = new Listing(listing);
  newListing.owner = req.user._id;
  newListing.image = { url: url, filename: filename };
  newListing.geometry = response.body.features[0].geometry; //set geometry from mapbox geocoding api response
  let savelisting = await newListing.save();
  console.log(savelisting);
  req.flash("success", "New Listing Created!");
  return res.redirect("/listings");
};

//edit listing route
module.exports.renderEditForm = async (req, res) => {
  let { id } = req.params;
  const listing = await Listing.findById(id);
  if (!listing) {
    req.flash("error", "Listing is not found");
    return res.redirect("/listings");
  }

  let originalImageUrl = listing.image.url;
  originalImageUrl = originalImageUrl.replace("/upload/", "/upload/w_250/"); //resize image for edit form display

  return res.render("listings/edit.ejs", { listing, originalImageUrl });
};

//update listing route
module.exports.updateListing = async (req, res) => {
  let { id } = req.params;

  let listing = await Listing.findByIdAndUpdate(
    id,
    { ...req.body },
    {
      new: true,
      runValidators: true,
    },
  );

  if (typeof req.file !== "undefined") {
    //check if user upload new image
    let url = req.file.path;
    let filename = req.file.filename;
    listing.image = { url: url, filename: filename };
    await listing.save();
  }
  req.flash("success", "Listing Updated!");
  return res.redirect(`/listings/${id}`);
};

// delete listing route
module.exports.deleteListing = async (req, res) => {
  let { id } = req.params;
  await Listing.findByIdAndDelete(id);
  req.flash("success", "Listing Deleted!");
  return res.redirect("/listings");
};
