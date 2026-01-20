const Joi = require("joi");

module.exports.listingSchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().required(),
  price: Joi.number().required(),
  location: Joi.string().required(),
  country: Joi.string().required().min(0),
  category: Joi.string()
    .valid(
      "Rooms",
      "Iconic-city",
      "Mountains",
      "Castles",
      "Swimming-pools",
      "Camping",
      "Beach",
    )
    .required(),
  image: Joi.string().allow("", null),
});

module.exports.reviewSchema = Joi.object({
  comment: Joi.string().required(),
  rating: Joi.number().required().min(1).max(5),
});
