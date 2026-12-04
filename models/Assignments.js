const mongoose = require('mongoose')

const AssignmentSchema = new mongoose.Schema({
    title: {
    type: String, 
    required: true, 
    trim: true
    }, 
dueDate: {
    type: Date, 
    required: true
}, 
user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User", 
    required: true, 
}, 
course: {
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Course", 
    required: true, 
}, 
assignmentType: {
type: String, 
enum: ["homework", "project", "extraCredit", "finalProject", "optionalAssignment", "testExam"]
}, 
estimatedCompletionTimeHours: {
    type: Number, 
    required: true, 
    min: 0
}, 
energyLevel: {
    type: String, 
    enum: ["low", "medium", "high"]
}, 
status: {
    type: String, 
    enum: ["not started", "in progress", "completed", "overdue", "abandoned"], 
    default: "not started"
}, 
instructions: {
    type: String, 
    trim: true, 
}, 
files:[{
    originalName: {
        type: String, 
        required: true}, 
    publicId: { 
        type: String, 
        required: true}, 
    resourceType: {
        type: String, 
    enum: ["image", "raw"], 
required: true}, 
format: String, 
bytes: {
    type: Number, 
    required: true},
}],

}, {timestamps: true}

)

module.exports = mongoose.model("Assignment", AssignmentSchema)