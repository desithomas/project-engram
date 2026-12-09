const Task = require("../models/Tasks")
const Course = require("../models/Courses")
const mongoose = require("mongoose")

//retrieving the tasks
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
        success: req.flash("success")
    })
}

//creating tasks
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

//will catch if a selected course does not belong to the user or if it cannot be found
if (courseId && !course){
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

console.log("[tasks] Task created.")
req.flash("success", "Task created.")
res.redirect("/tasks")
}


//completing tasks 
exports.completeTask = async (req, res) => { 
    if (!mongoose.isValidObjectId(req.params.taskId)){
        return res.sendStatus(404)
    }

const task = await Task.findOneAndUpdate(
    {
        _id: req.params.taskId, 
        user: req.user._id
    }, 
    { isComplete: true }
)

if(!task) {
    return res.sendStatus(404)
}

req.flash("success", "Task marked complete.")
console.log("[tasks] Task marked complete.")
res.redirect("/dashboard")
}

exports.updateTask = async (req, res) => {
    if (!mongoose.isValidObjectId(req.params.taskId)){
        return res.sendStatus(404)
}

const title = req.body.title?.trim()
const dueDateInput = req.body.dueDate?.trim()
const courseId = req.body.course?.trim()

if (!title){
    req.flash("errors", "Please enter the name of your task.")
    return res.redirect('/tasks')
}

if (courseId && !mongoose.isValidObjectId(courseId)) { 
    req.flash("errors", "Please choose a valid course.")
    return res.redirect('/tasks')
}
const course = courseId ? await Course.findOne({_id: courseId, user: req.user._id}).select("_id") : null 

if (courseId && !course){
    req.flash("errors", "Unable to find course.")
    return res.redirect('/tasks')
}

let dueDate = null 

if (dueDateInput){
    dueDate = new Date(dueDateInput)

    if (Number.isNaN(dueDate.getTime())) {
        req.flash("errors", "Enter a valid due date.")
        return res.redirect('/tasks')
    }
}

const task = await Task.findOneAndUpdate({
    _id: req.params.taskId, user: req.user._id }, 
    { title, 
        dueDate, 
        course: course ? course._id : null
    }, 
    {runValidators: true }
)

if (!task) {
    return res.sendStatus(404)
}

req.flash('success', 'Task updated')
console.log("[tasks] Task updated.")
return res.redirect('/tasks')
}

exports.deleteTask = async (req, res) => { 
    if (!mongoose.isValidObjectId(req.params.taskId)){
        return res.sendStatus(404)
    }


const task = await Task.findOneAndDelete({
    _id: req.params.taskId, 
    user: req.user._id
})

if (!task) {
    return res.sendStatus(404)
}

req.flash("success", "Task deleted.")
console.log("[tasks] Task deleted.")
return res.redirect('/tasks')
}