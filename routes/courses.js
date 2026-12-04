 const express = require("express");
 const router = express.Router();
 
 //points to the controller 
 const coursesController = require("../controllers/courses")
 
 const {ensureAuth} = require("../middleware/auth")
 
 //only put the / bc Express will go to /courses/courses if you add it; uses the route inside of the router
 router.get("/", ensureAuth, coursesController.getCourses) 
 router.post('/', ensureAuth, coursesController.createCourse)
 
 
 module.exports = router;