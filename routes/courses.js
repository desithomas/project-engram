 const express = require("express");
 const router = express.Router();
 
 //points to the controller 
 const coursesController = require("../controllers/courses")
 
 const {ensureAuth} = require("../middleware/auth")
 
 //only put the / bc Express will go to /courses/courses if you add it; uses the route inside of the router
 router.get("/", ensureAuth, coursesController.getCourses) 
 router.post('/', ensureAuth, coursesController.createCourse)
 
router.put('/:courseId', (req, res, next) => {
    console.log('[courses] PUT /courses/:courseId matched'); next()
}, ensureAuth, coursesController.updateCourse)

router.delete(
    '/:courseId',
    (req, res, next) => {
        console.log('[courses] DELETE /courses/:courseId matched')
        next()
    },
    ensureAuth,
    coursesController.deleteCourse
)

 module.exports = router;
