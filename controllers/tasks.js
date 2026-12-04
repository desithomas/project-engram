const Task = require("../models/Tasks")
const Course = require("../models/Courses")
const mongoose = require("mongoose")

exports.getTasks = async (req, res) => {
    const courses = await Course.find({user: req.user._id}).sort({semester: 1, title: 1}).lean()

    const tasks = await Task.find({user: req.user._id }).populate({
        path: "course", 
        select: "title", 
        match: {user: req.user._id}, 
    }).sort({ dueDate: 1}).lean()

    res.render("tasks", {
        title: "Tasks", 
        user: req.user, 
        courses, 
        tasks,
        errors: req.flash("errors"),
    })
}

exports.createTask = async (req, res) => {
    const title = req.body.title?.trim()
    const courseId = req.body.course?.trim()
    const dueDateInput = req.body.dueDate?.trim()
if (!title) {
    req.flash("errors", "Enter the name of your task")
    return res.redirect("/tasks")
}

if (courseId && !mongoose.isValidObjectId(courseId)){
    req.flash("errors", "You must select a course.")
    return res.redirect("/tasks")
}

const course = courseId ? 
await Course.findOne({_id: courseId, 
    user: req.user._id
}) : null


if (!courseId && course){
    req.flash("errors", "Could not find the selected course.")
    return res.redirect("/tasks")
}

let dueDate 
if (dueDateInput) {
    dueDate = new Date(dueDateInput)
    if (Number.isNaN(dueDate.getTime())) {
        req.flash("errors", "Please enter a real due date.")
        return res.redirect("/tasks")
    }
}


await Task.create({
    title, 
    dueDate, 
    user: req.user._id, 
    course: course? course._id : null,
})

res.redirect("/tasks")

}