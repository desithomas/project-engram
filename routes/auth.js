const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth");

const { ensureAuth, ensureGuest } = require("../middleware/auth");



//sign in routes and sign up routes

//ensureGuest even for signed in users tso that they can be redirected if they try to sign in again
router.get("/signin", ensureGuest, authController.getLogin)
router.get("/signup", ensureGuest, authController.getSignup)
router.get('/auth/google/calendar', ensureAuth, authController.startGoogleCalendarOAuth)
router.get('/auth/google/callback', ensureAuth, authController.googleCalendarCallback)
router.post('/signin', ensureGuest, authController.postLogin)
router.post('/signup', ensureGuest, authController.postSignup)
router.post('/logout', ensureAuth, ensureGuest, authController.logout)

module.exports = router;