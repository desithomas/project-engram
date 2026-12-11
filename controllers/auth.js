const passport = require("passport");
const validator = require("validator");
const User = require("../models/User");
const crypto = require("crypto");
const {
  createOAuthClient,
  googleCalendarScopes,
  encryptGoogleCalendarRefreshToken,
} = require("../config/googleCalendar");

exports.getLogin = (req, res) => {
  if (req.user) {
    return res.redirect("/dashboard");
  }
  res.render("signin", {
    title: "Sign-in",
    errors: req.flash("errors").flat(),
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
      return next(error);
    }

    req.session.destroy((error) => {
      if (error) {
        return next(error);
      }

      return res.redirect("/");
    });
  });
};

exports.getSignup = (req, res) => {
  if (req.user) {
    return res.redirect("/dashboard");
  }
  res.render("signup", {
    title: "Create Account",
  });
};

exports.postSignup = async (req, res, next) => {
  const userName =
    typeof req.body.username === "string" ? req.body.username.trim() : "";
  const email = typeof req.body.email === "string" ? req.body.email.trim() : "";
  const password =
    typeof req.body.password === "string" ? req.body.password : "";
  const confirmPassword =
    typeof req.body.confirmPassword === "string"
      ? req.body.confirmPassword
      : "";

  const validationErrors = [];

  if (!userName) {
    validationErrors.push({ msg: "Username cannot be blank." });
  }
  if (!validator.isEmail(email)) {
    validationErrors.push({ msg: "Please enter a valid email address." });
  }

  if (!validator.isLength(password, { min: 8 })) {
    validationErrors.push({
      msg: "Password must be at least 8 characters long.",
    });
  }

  if (password !== confirmPassword) {
    validationErrors.push({ msg: "Passwords do not match." });
  }

  if (validationErrors.length) {
    req.flash("errors", validationErrors);
    return res.redirect("/signup");
  }

  const normalizedEmail = validator.normalizeEmail(email, {
    gmail_remove_dots: false,
  });

  try {
    const existingUser = await User.findOne({
      $or: [{ email: normalizedEmail }, { userName }],
    });

    if (existingUser) {
      req.flash("errors", {
        msg: "An account with that email or username already exists.",
      });
      return res.redirect("/signup");
    }

    const user = new User({
      userName,
      email: normalizedEmail,
      password,
    });

    await user.save();

    req.logIn(user, (loginError) => {
      if (loginError) {
        return next(loginError);
      }
      return res.redirect("/dashboard");
    });
  } catch (error) {
    return next(error);
  }
};


//When user clicks to connect to the Google calendar, the app O'Auth route calls this right here which makes a state value and then send the user to Google with the scope requested. Then Google sends the user back with the callback route, checks the state and takes the tokens and saves them to the specific user so they don't have to keep signing in. 

//at the point the calendar loads, the page will req the events for the date range being displayed on the calendar. 
exports.startGoogleCalendarOAuth = (req, res) => {
  const state = crypto.randomBytes(32).toString("hex");
  req.session.googleCalendarOAuthState = state;

  const oauth2Client = createOAuthClient();
  const authorizationOptions = {
    // 'online' (default) or 'offline' (gets refresh_token)
    access_type: "offline",
    // Enable incremental authorization. Recommended as a best practice.
    include_granted_scopes: true,
    scope: googleCalendarScopes,
    state: state,
  };

  authorizationOptions.prompt = "consent";

  const authorizationUrl = oauth2Client.generateAuthUrl(authorizationOptions);
  return res.redirect(authorizationUrl);
};
//this is checking the state and is dealing with the tokensd 
exports.googleCalendarCallback = async (req, res, next) => {
  const expectedState = req.session.googleCalendarOAuthState;
  const returnedState = req.query.state;
  //should only be used once
  delete req.session.googleCalendarOAuthState;

  if (
    typeof expectedState !== "string" ||
    typeof returnedState !== "string" ||
    expectedState !== returnedState
  ) {
    req.flash(
      "errors",
      "Unable to verify connection to Google Calendar. Please try again.",
    );
    return res.redirect("/dashboard");
  }
  if (typeof req.query.error === "string") {
    req.flash("errors", "Google Calendar access was not granted.");
    return res.redirect("/dashboard");
  }

  const authorizationCode = req.query.code;

  if (typeof authorizationCode !== "string") {
    req.flash(
      "errors",
      "No authorization code was returned. Please try again.",
    );
    return res.redirect("/dashboard");
  }
  try {
    const oauth2Client = createOAuthClient();
    const { tokens } = await oauth2Client.getToken(authorizationCode);
    const user = await User.findById(req.user._id);

    if (!user) {
      return next(
        new Error(
          "Could not find the signed in user for the Google Calendar connection",
        ),
      );
    }

    if (typeof tokens.refresh_token === "string") {
      user.googleCalendarTokens = encryptGoogleCalendarRefreshToken(
        tokens.refresh_token,
      );
    } else if (!user.googleCalendarTokens?.encryptedRefreshToken) {
      req.flash(
        "errors",
        "No refresh token was provided. Please try to connect again.",
      );

      return res.redirect("/dashboard");
    }
    await user.save();
    req.flash("success", "Google Calendar is connected!");
    return res.redirect("/dashboard");
  } catch (error) {
    return next(error);
  }
};
