const Course = require("../models/Courses")
const Task = require("../models/Tasks")
const Assignment = require('../models/Assignments')
const Flashcard = require('../models/Flashcards')
const mongoose = require("mongoose")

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
        errors: req.flash('errors'),
        success: req.flash('success')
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

console.log("[courses] Course created.")
req.flash("success", "Course created.")
res.redirect("/courses")

}


//delete

exports.updateCourse = async (req, res) => {
    const courseId = req.params.courseId
    const title = req.body.title?.trim()
    const semester = req.body.semester?.trim()

    if(!mongoose.isValidObjectId(courseId)) {
        console.log('[courses] Could not update course, the course id was invalid')
    return res.sendStatus(404)
}

if (!title || !semester){
    console.log('[courses] The update could not be done, there are missing course fields.')
    req.flash('errors', 'Enter both the course name and the semester')
    return res.redirect('/courses')
}

const updatedCourse = await Course.findOneAndUpdate(
    {
        _id: courseId,
        user: req.user._id,
    },
    {
        $set: { title, semester},
    },
    { runValidators: true}
)
if (!updatedCourse){
    console.log('[courses] Unable to update, could not find a course for the user.')
    return res.sendStatus(404)
}

console.log('[courses] The course was updated!')
req.flash('success', 'Course updated')
res.redirect('/courses')
}


//delete
exports.deleteCourse = async (req, res) => {
    const courseId = req.params.courseId

    if (!mongoose.isValidObjectId(courseId)) {
        console.log('[courses] Unable to delete due to an invalid course id')
        return res.sendStatus(404)
    }

    const course = await Course.findOne({
        _id: courseId,
        user: req.user._id,
    }).select("_id")

    if (!course) {
        console.log('[courses] Unable to delete, could not find a course for the user')
        return res.sendStatus(404)
    }

    const [hasAssignments, hasTasks, hasFlashcards] = await Promise.all([
        Assignment.exists({ course: courseId }),
        Task.exists({ course: courseId }),
        Flashcard.exists({ course: courseId }),
    ])

    if (hasAssignments || hasTasks || hasFlashcards) {
        console.log('[courses] Unable to delete due to work attached to the course')
        req.flash('errors', 'This course still has assignments, tasks, or flashcards. Move or delete them before deleting the course.')
        return res.redirect('/courses')
    }

    const deletedCourse = await Course.findOneAndDelete({
        _id: courseId,
        user: req.user._id,
    })

    if (!deletedCourse) {
        console.log('[courses] Unable to delete, could not find a course for the user')
        return res.sendStatus(404)
    }

    console.log('[courses] Course deleted')
    req.flash('success', 'Course deleted.')
    res.redirect('/courses')
}