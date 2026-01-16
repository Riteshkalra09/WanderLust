const User = require("../models/user.js");

//render signup form
module.exports.renderSignupForm = (req, res) => {
  res.render("users/signup.ejs");
};

//signup logic
module.exports.signup = async (req, res, next) => {
  try {
    let { username, email, password } = req.body;
    const newuser = new User({ email, username });

    let registerUser = await User.register(newuser, password);
    console.log(registerUser);
    req.login(registerUser, (err) => {
      if (err) return next(err);
      req.flash("success", "Welcome to wanderlust ");
      res.redirect("/listings");
    });
  } catch (e) {
    req.flash("error", e.message);
    res.redirect("/signup");
  }
};

//login form render
module.exports.renderLoginForm = (req, res) => {
  res.render("users/login.ejs");
};

//login logic
module.exports.login = async (req, res) => {
  req.flash("success", "Welcome Back to wanderlust! You are logged in!");
  let redirectUrl = res.locals.redirectUrl || "/listings";
  res.redirect(redirectUrl);
};

//logout logic
module.exports.logout = (req, res, next) => {
  req.logout((err) => {
    // req.logout works delete the user  from session
    if (err) {
      return next(err);
    }
    req.flash("success", "you are logged out!");
    res.redirect("/listings");
  });
};
