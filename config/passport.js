const LocalStrategy = require("passport-local").Strategy;
const User = require("../models/User");

module.exports = function (passport) {
  passport.use(
    new LocalStrategy({ usernameField: "email" }, 
        async (email, password, done) => {
    try {
         const user = await User.findOne({
            email: email.toLowerCase()
        })

    if (!user || !user.password) {
        return done(null, false, {
            msg: "Incorrect email or password.",
        })
    }

    const passwordIsCorrect = await user.comparePassword(password)

    if (!passwordIsCorrect){
        return done(null, false, {
            msg: "Incorrect email or password."
        })
    }
        return done(null, user)
}       catch (error) {
    return done(error)
}
    }
    ))


  passport.serializeUser((user, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id)
        return done(null, user)
    } catch (error){
        return done(error)
    }
})
}