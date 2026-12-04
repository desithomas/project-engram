const passport = require("passport");
const validator = require("validator");
const User = require("../models/User");

exports.getLogin = (req, res) => {
  if (req.user) {
    return res.redirect("/dashboard");
  }
  res.render("signin", {
    title: "Sign-in",
    errors: req.flash('errors').flat()
  });
};

exports.postLogin = (req, res, next) => {
  const validationErrors = [];
  if (!validator.isEmail(req.body.email))
    validationErrors.push({ msg: "Please enter a valid email address." });
  if (validator.isEmpty(req.body.password))
    validationErrors.push({ msg: "Password cannot be blank." });

  if (validationErrors.length) {
    req.flash("errors", validationErrors);
    return res.redirect("/signin");
  }
  req.body.email = validator.normalizeEmail(req.body.email, {
    gmail_remove_dots: false,
  });

  passport.authenticate("local", (err, user, info) => {
    if (err) {
      return next(err);
    }
    if (!user) {
      req.flash("errors", info);
      return res.redirect("/signin");
    }
    req.logIn(user, (err) => {
      if (err) {
        return next(err);
      }
      req.flash("success", { msg: "Success! You are logged in." });
      res.redirect(req.session.returnTo || "/dashboard");
    });
  })(req, res, next);
};

exports.logout = (req, res, next) => {
    req.logout((error) => {
        if (error) {
            return next(error)
        }

        req.session.destroy((error) => {
            if(error) {
                return next(error)
            }

            return res.redirect('/')
        })
    })
}

exports.getSignup = (req, res) => {
  if (req.user) {
    return res.redirect("/dashboard");
  }
  res.render("signup", {
    title: "Create Account",
  });
};

exports.postSignup = async (req, res, next) => {
const userName = typeof req.body.username === "string" ? req.body.username.trim() : ""
const email = typeof req.body.email === "string" ? req.body.email.trim() : ""
const password = typeof req.body.password === "string" ? req.body.password : ""
const confirmPassword = typeof req.body.confirmPassword === "string" ? req.body.confirmPassword : ""

const validationErrors = []

if (!userName) {
    validationErrors.push ({msg: "Username cannot be blank."})
}
if(!validator.isEmail(email)){
    validationErrors.push({ msg: "Please enter a valid email address."})
}

if(!validator.isLength(password, {min: 8})) {
    validationErrors.push({
        msg: "Password must be at least 8 characters long."
    })
}

if (password !== confirmPassword){
    validationErrors.push({ msg: "Passwords do not match."})
}

if(validationErrors.length) {
    req.flash("errors", validationErrors)
    return res.redirect("/signup")
}

const normalizedEmail = validator.normalizeEmail(email, {
    gmail_remove_dots: false,
})

try{
    const existingUser = await User.findOne({
        $or: [{email: normalizedEmail}, {userName}]
    })

    if (existingUser){ req.flash("errors", {
        msg: "An account with that email or username already exists."
    })
    return res.redirect("/signup")
}

const user = new User({
    userName, 
    email: normalizedEmail, 
    password,
})

await user.save()

req.logIn(user, (loginError) => {
    if(loginError) {
        return next(loginError)
    }
    return res.redirect('/dashboard') 
})

} catch (error) {
    return next(error)
}
}