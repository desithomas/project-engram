const Course = require("../models/Courses")
const Task = require("../models/Tasks")

exports.getCourses = async (req, res) => { 
    const courses = await Course.find({user: req.user._id}).sort({semester: 1, title: 1}).lean()

    const tasks = await Task.find({
        user: req.user._id, 
        course: { $in: courses.map(course => course._id)},
    }).sort({ dueDate: 1}).lean()

    const courseTasks = courses.map(course => ({ 
        ...course, 
        tasks: tasks.filter(
            task => task.course.toString()
 === course._id.toString())
    }))

    res.render("courses", {
        title: "Courses",
        user: req.user, 
        courses: courseTasks, 
        errors: req.flash('errors')
    })
}

exports.createCourse = async (req, res) => {
    const title = req.body.title?.trim()
    const semester = req.body.semester?.trim()


if(!title || !semester) {
    req.flash("errors", "You must enter both a course name and the semester")
    return res.redirect("/courses")
}

await Course.create({
    title, 
    semester, 
    user: req.user._id
})

res.redirect("/courses")

}