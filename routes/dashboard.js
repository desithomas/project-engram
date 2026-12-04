const express = require("express");
const router = express.Router();

//points to the controller 
const dashboardController = require("../controllers/dashboard")

const {ensureAuth, ensureGuest} = require("../middleware/auth")

router.get("/", ensureAuth, dashboardController.getDashboard)


module.exports = router;
