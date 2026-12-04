const mongoose = require('mongoose')
 const CourseSchema = new mongoose.Schema({
    title: {
        type: String, 
        required: true, 
        trim: true,
    }, 
    semester: {
        type: String, 
        required: true, 
        trim: true,
    }, 
    isComplete: {
        type: Boolean, 
        default: false,
    }, 
    user: {
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        required: true, 
    }
 })

 module.exports = mongoose.model("Course", CourseSchema)