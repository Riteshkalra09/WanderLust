if (process.env.NODE_ENV !== "production") {
  require("dotenv").config();
}

const express = require("express");
const app = express();
const port = 3000;
const host = "0.0.0.0";
const mongoose = require("mongoose");
const path = require("path");
const methodOverride = require("method-override");
const ejsMate = require("ejs-mate");
const ExpressError = require("./utils/ExpressError");
// const cookieParser = require(" cookie-parser");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const flash = require("connect-flash");
const passport = require("passport");
const LocalStrategy = require("passport-local");
const User = require("./models/user.js");

// require from routes
const listings = require("./routes/listing.js");
const reviews = require("./routes/review.js");
const users = require("./routes/user.js");
const dbUrl =
  process.env.ATLASDB_URL || "mongodb://localhost:27017/wanderLustDb";

//when using MongoDB Atlas local
// const dbUrl = "mongodb://localhost:27017/wanderLustDb";

if (!process.env.ATLASDB_URL) {
  throw new Error(
    "MongoDB connection string is missing! Set ATLASDB_URL in your .env file.",
  );
}

// set ejs-mate as the template engine
app.engine("ejs", ejsMate);

// set view engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
// middleware to serve static files
app.use(express.static(path.join(__dirname, "/public")));
// middleware to override methods
app.use(methodOverride("_method"));

//connect to MongoDB
main()
  .then(() => {
    console.log("Database connection successful");
  })
  .catch((err) => {
    console.error("Database connection error:", err);
  });

async function main() {
  await mongoose.connect(dbUrl);
  console.log("Connected to MongoDB");
}

//store session in mongoDB
const store = MongoStore.create({
  mongoUrl: dbUrl,
  // crypto: {
  //   secret: process.env.SESSION_SECRET,
  // },
  touchAfter: 24 * 3600, // time period in seconds
});

store.on("error", () => {
  console.log("ERROR in MONGO SESSION STORE", err);
});

//define session option
const sessionOptions = {
  store: store,
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: true,
  cookie: {
    expires: Date.now() + 7 * 24 * 60 * 60 * 1000, //milisecond
    maxAge: 7 * 24 * 60 * 60 * 1000,
    httpOnly: true,
  },
};

//call session
app.use(session(sessionOptions));
app.use(flash()); //call flash

//use passport for password
app.use(passport.initialize());
app.use(passport.session());
// use static authenticate method of model in LocalStrategy
passport.use(new LocalStrategy(User.authenticate()));
// use static serialize and deserialize of model for passport session support
passport.serializeUser(User.serializeUser());
passport.deserializeUser(User.deserializeUser());

//use locals
app.use((req, res, next) => {
  res.locals.success = req.flash("success");
  res.locals.error = req.flash("error");
  res.locals.currUser = req.user;
  next();
});

// root route
app.get("/", (req, res) => {
  res.redirect("/listings");
});

//Express router listing
app.use("/listings", listings);
//Express router reviews
app.use("/listings/:id/reviews", reviews);
//Express router users
app.use("/", users);

//for Any request that doesn’t match your routes will reach this middleware.
app.use((req, res, next) => {
  next(new ExpressError(404, "Page Not Found"));
});

//middleware /error handler
app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }
  let { statusCode = 500, message = "something went wrong" } = err;
  res.status(statusCode).render("error.ejs", { message });
});

app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
  // console.log(`Server is running on http://${host}:${port}`);
});
