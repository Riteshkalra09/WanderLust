const mongoose = require("mongoose");
const initdata = require("./data.js");
const Listing = require("../models/listing");

//connect to MongoDB
main()
  .then(() => {
    console.log("Database connection successful");
  })
  .catch((err) => {
    console.error("Database connection error:", err);
  });

async function main() {
  await mongoose.connect("mongodb://localhost:27017/wanderLustDb");
  console.log("Connected to MongoDB");
}

const initDB = async () => {
  await Listing.deleteMany({});
  initdata.data = initdata.data.map((obj) => ({
    ...obj,
    owner: "6964b6d9fdef8ec9895c2ad3",
  }));
  await Listing.insertMany(initdata.data);
  console.log("Database initialized with sample data");
};

initDB();
