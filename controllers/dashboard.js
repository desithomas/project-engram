const Task = require("../models/Tasks")
const Assignment = require('../models/Assignments')

const getDaysUntilDue = (dueDate) => {
    const dueDateText = new Date(dueDate).toISOString().slice(0, 10)

    const todayText = new Intl.DateTimeFormat("en-CA", {
        timeZone: "America/New_York"
    }).format(new Date())

    const millisecondsPerDay = 24 * 60 * 60 * 1000
    const dueDay = Date.parse(dueDateText)
    const today = Date.parse(todayText)

    return Math.round((dueDay - today) / millisecondsPerDay)
}

exports.getDashboard = async (req, res) => {
    const tasks = await Task.find({user: req.user._id}).sort({dueDate: 1}).lean()

    const assignments = await Assignment.find({ user: req.user._id}).populate({
        path: "course", 
        select: "title", 
        match: {user: req.user._id}
    }).sort({ dueDate: 1}).lean()

    const tasksWithDueDates = tasks.map(task => ({...task, daysUntilDue: task.dueDate ? getDaysUntilDue(task.dueDate) : null }))

    const assignmentsWithDueDates = assignments.map(assignment => ({...assignment,daysUntilDue: getDaysUntilDue(assignment.dueDate)}))

    const currentTasks = tasksWithDueDates.filter(task => !task.isComplete && (task.daysUntilDue === null || task.daysUntilDue >= 0))

    const currentAssignments = assignmentsWithDueDates.filter(assignment => assignment.status !== "completed" && assignment.status !== "abandoned" && assignment.daysUntilDue >= 0)

    const overDueAssignments = assignmentsWithDueDates.filter(assignment => assignment.status !== 'completed' && assignment.status !== "abandoned" && assignment.daysUntilDue < 0)

    const completedAssignments = assignmentsWithDueDates.filter(assignment => assignment.status === "completed")

    const overDueTasks = tasksWithDueDates.filter(task => !task.isComplete && task.daysUntilDue !== null && task.daysUntilDue < 0)

    const completedTasks = tasksWithDueDates.filter(task => task.isComplete)

    const summary = {
        current: currentTasks.length + currentAssignments.length,
        overdue: overDueTasks.length + overDueAssignments.length,
        completed: completedTasks.length + completedAssignments.length,
    }

    res.render("dashboard", {
        title: "Dashboard", 
        user: req.user,
        errors: req.flash("errors"), 
        success: req.flash('success'),
        summary,
        currentTasks, 
        overDueTasks, 
        completedTasks, 
        currentAssignments, 
        overDueAssignments, 
        completedAssignments
    })
}

