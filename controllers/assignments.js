const fs = require("node:fs/promises")
const path = require("node:path")
const crypto = require("node:crypto")
const mongoose = require("mongoose")
const Assignment = require("../models/Assignments")
const Course = require("../models/Courses")
const cloudinary = require("../config/cloudinary")
const { Readable } = require("node:stream")
const { pipeline } = require("node:stream/promises")

const assignmentTypes = new Set([
    "homework", 
    "project", 
    "extraCredit", 
    "finalProject", 
    "optionalAssignment", 
    "testExam",
])

const energyLevels = new Set(["low", "medium", "high"])
const assignmentStatuses = new Set([
    "not started",
    "in progress",
    "completed",
    "overdue",
    "abandoned",
])
const imageExtensions = new Set([".png", ".jpg", ".jpeg", ".heic"])

async function uploadAssignmentFile(file) {
    const extension = path.extname(file.originalname).toLowerCase()
    const resourceType = imageExtensions.has(extension) ? "image" : "raw"
    const publicId = `${crypto.randomUUID()}${resourceType === "raw" ? extension : ""}`

    const result = await cloudinary.uploader.upload(file.path, {
        resource_type: resourceType, 
        type: "authenticated", 
        folder: "engram/assignments", 
        public_id: publicId, 
        overwrite: false,
    })

    return {
        originalName: file.originalname, 
        publicId: result.public_id, 
        resourceType: result.resource_type, 
        format: result.format, 
        bytes: result.bytes,
    }
}

async function removeTempFiles(files) {
    await Promise.all(files.map(async file => { 
        try {
            await fs.unlink(file.path)
        } catch (error) {
            if(error.code !== "ENOENT") {
                throw error
            }
        }
    }))
}



exports.getAssignments = async (req, res) => {
    const [courses, assignments] = await Promise.all([
        Course.find({user: req.user._id}).sort({semester: 1, title: 1}).lean(),
    
        Assignment.find({user: req.user._id}).populate({
            path: "course", 
            select: "title semester", 
            match: {user: req.user._id},
        })
        .sort({ dueDate: 1 })
        .lean(),
    ])

    res.render("assignments", {
        title: "Assignments", 
        user: req.user, 
        courses,
        assignments, 
        errors: req.flash("errors"), 
        success: req.flash("success")
})
}

exports.createAssignment = async (req, res) => {
    const tempFiles = req.files ?? []
    const uploadedFiles = []

    try { 
        const title = req.body.title?.trim()
        const courseId = req.body.course?.trim()
        const dueDateInput = req.body.dueDate?.trim()
        const estimatedHoursInput = req.body.estimatedCompletionTimeHours
        const estimatedHours = Number(estimatedHoursInput)
        const assignmentType = req.body.assignmentType?.trim()
        const energyLevel = req.body.energyLevel?.trim()

        if (!title || !dueDateInput || estimatedHoursInput === undefined || estimatedHoursInput === "" || !Number.isFinite(estimatedHours) || estimatedHours < 0) {
            req.flash("errors", "Enter a title, due date, and the estimated time needed to complete the assignment")
            return res.redirect("/assignments")
        }

        const dueDate = new Date(dueDateInput)
        if (Number.isNaN(dueDate.getTime())) {
            req.flash("errors", "Enter a valid due date. ")
            return res.redirect('/assignments')
        }

        if (!courseId || !mongoose.isValidObjectId(courseId)){
            req.flash("errors", "Select a valid course, please.")
            return res.redirect("/assignments")
        }

        const course = await Course.findOne({
            _id: courseId, 
            user: req.user._id,
        }).select("_id")

        if (!course){
            req.flash("errors", "Unable to find selected course.")
            return res.redirect("/assignments")
        }

        if (assignmentType && !assignmentTypes.has(assignmentType)){
            req.flash("errors", "Please choose a valid assignment type.")
            return res.redirect('/assignments')
        }

        if (energyLevel && !energyLevels.has(energyLevel)){
            req.flash("errors", "Please choose a valid energy level.")
            return res.redirect("/assignments")
        }

        for (const file of tempFiles){
            uploadedFiles.push(await uploadAssignmentFile(file))
        }
        await Assignment.create({
            title, 
            assignmentType: assignmentType || undefined, 
            dueDate, 
            estimatedCompletionTimeHours: estimatedHours, 
            energyLevel: energyLevel || undefined, 
            course: course._id, 
            user: req.user._id, 
            instructions: req.body.instructions?.trim(), 
            files: uploadedFiles,
        })
        console.log("[assignments] Assignment created.")
        req.flash("success", "Assignment saved.")
        res.redirect("/assignments")
    } catch (error) {
        await Promise.all(uploadedFiles.map(file => 
            cloudinary.uploader.destroy(file.publicId, {
                resource_type: file.resourceType, 
                type: "authenticated",
            })
        ))
        throw error
    } finally {
        await removeTempFiles(tempFiles)
    }
}

exports.updateAssignment = async (req, res) => {
    const assignmentId = req.params.assignmentId

    if (!mongoose.isValidObjectId(assignmentId)) {
        console.log("[assignments] Unable to update because the assignment id was invalid.")
        return res.sendStatus(404)
    }

    const title = req.body.title?.trim()
    const courseId = req.body.course?.trim()
    const dueDateInput = req.body.dueDate?.trim()
    const estimatedHoursInput = req.body.estimatedCompletionTimeHours
    const estimatedHours = Number(estimatedHoursInput)
    const assignmentType = req.body.assignmentType?.trim()
    const energyLevel = req.body.energyLevel?.trim()
    const status = req.body.status?.trim()
    const instructions = req.body.instructions?.trim()

    if (
        !title ||
        !dueDateInput ||
        estimatedHoursInput === undefined ||
        estimatedHoursInput === "" ||
        !Number.isFinite(estimatedHours) ||
        estimatedHours < 0
    ) {
        req.flash("errors", "Enter a title, due date, and a valid estimated completion time.")
        return res.redirect("/assignments")
    }

    const dueDate = new Date(dueDateInput)
    if (Number.isNaN(dueDate.getTime())) {
        req.flash("errors", "Enter a valid due date.")
        return res.redirect("/assignments")
    }

    if (!courseId || !mongoose.isValidObjectId(courseId)) {
        req.flash("errors", "Select a valid course.")
        return res.redirect("/assignments")
    }

    if (assignmentType && !assignmentTypes.has(assignmentType)) {
        req.flash("errors", "Please choose a valid assignment type.")
        return res.redirect("/assignments")
    }

    if (energyLevel && !energyLevels.has(energyLevel)) {
        req.flash("errors", "Please choose a valid energy level.")
        return res.redirect("/assignments")
    }

    if (!assignmentStatuses.has(status)) {
        req.flash("errors", "Please choose a valid assignment status.")
        return res.redirect("/assignments")
    }

    const course = await Course.findOne({
        _id: courseId,
        user: req.user._id,
    }).select("_id")

    if (!course) {
        req.flash("errors", "Unable to find the selected course.")
        return res.redirect("/assignments")
    }

    const assignment = await Assignment.findOne({
        _id: assignmentId,
        user: req.user._id,
    })

    if (!assignment) {
        console.log("[assignments] Unable to update because the assignment was not found for this user.")
        return res.sendStatus(404)
    }

    assignment.title = title
    assignment.assignmentType = assignmentType || undefined
    assignment.dueDate = dueDate
    assignment.estimatedCompletionTimeHours = estimatedHours
    assignment.energyLevel = energyLevel || undefined
    assignment.status = status
    assignment.instructions = instructions
    assignment.course = course._id

    await assignment.save()

    console.log("[assignments] Assignment updated.")
    req.flash("success", "Assignment updated.")
    res.redirect("/assignments")
}

exports.deleteAssignment = async (req, res) => {
    const assignmentId = req.params.assignmentId

    if (!mongoose.isValidObjectId(assignmentId)) {
        console.log("[assignments] Unable to delete because the assignment id was invalid.")
        return res.sendStatus(404)
    }

    const assignment = await Assignment.findOne({
        _id: assignmentId,
        user: req.user._id,
    })

    if (!assignment) {
        console.log("[assignments] Unable to delete because the assignment was not found for this user.")
        return res.sendStatus(404)
    }

    for (const file of assignment.files) {
        try {
            const result = await cloudinary.uploader.destroy(file.publicId, {
                resource_type: file.resourceType,
                type: "authenticated",
            })

            if (result.result !== "ok" && result.result !== "not found") {
                console.error("[assignments] Cloudinary did not confirm file deletion.", result.result)
                req.flash("errors", "The assignment was not deleted because an attached file could not be removed. Please try again.")
                return res.redirect("/assignments")
            }
        } catch (error) {
            console.error("[assignments] Unable to delete an attached file from Cloudinary.", error)
            req.flash("errors", "The assignment was not deleted because an attached file could not be removed. Please try again.")
            return res.redirect("/assignments")
        }
    }

    const deletedAssignment = await Assignment.findOneAndDelete({
        _id: assignmentId,
        user: req.user._id,
    })

    if (!deletedAssignment) {
        console.log("[assignments] Unable to delete because the assignment was no longer found.")
        return res.sendStatus(404)
    }

    console.log("[assignments] Assignment deleted.")
    req.flash("success", "Assignment and attached files deleted.")
    res.redirect("/assignments")
}


exports.downloadAssignmentFile = async (req, res) => { 
    const {assignmentId, fileId} = req.params

    if (!mongoose.isValidObjectId(assignmentId) || !mongoose.isValidObjectId(fileId))
        {
            return  res.sendStatus(404)
        }

    const assignment = await Assignment.findOne({
        _id: assignmentId, 
        user: req.user._id,
    })
    if (!assignment){
        return res.sendStatus(404)
    }

    const file = assignment.files.id(fileId)

    if (!file) {
        return res.sendStatus(404)
    }

    const signedUrl = cloudinary.url(file.publicId, {
        resource_type: file.resourceType, 
        type: "authenticated", 
        sign_url: true, 
        secure: true,
        ...(file.resourceType === "image" && file.format ? {format: file.format} : {})
    })

    const cloudinaryResponse = await fetch(signedUrl)
    
    if (!cloudinaryResponse.ok || !cloudinaryResponse.body){
        throw new Error(`File did not download onto Cloudinary successfully: ${cloudinaryResponse.status}`)
    
}

res.attachment(file.originalName)
res.setHeader("Content-Type", "application/octet-stream")

await pipeline(Readable.fromWeb(cloudinaryResponse.body), res)
}

exports.completeAssignment = async (req, res) => { 
    if (!mongoose.isValidObjectId(req.params.assignmentId)){
        return res.sendStatus(404)
    }
    const assignment= await Assignment.findOneAndUpdate(
        {_id: req.params.assignmentId, 
            user: req.user._id, 
            status: { $ne: "abandoned"}
        }, 
        {status: "completed"}
    )
    if (!assignment) {
        return res.sendStatus(404)
    }
    req.flash("success", "Assignment marked complete.")
    console.log("[assignments] Assignment marked complete.")
    res.redirect('/dashboard')
}