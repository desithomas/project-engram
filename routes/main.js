const express = require("express");
const router = express.Router();



const authController = require("../controllers/auth");
const homeController = require("../controllers/home");



const { ensureAuth, ensureGuest } = require("../middleware/auth");

const calendarController = require("../controllers/calendar")

//Main Routes - simplified for now
router.get("/", homeController.getIndex);

router.get('/calendar', ensureAuth, calendarController.getCalendar)
router.get('/calendar/events', ensureAuth, calendarController.getGoogleCalendarEvents)
router.post('/calendar/public-id', ensureAuth, calendarController.savePublicCalendarId)










module.exports = router;
