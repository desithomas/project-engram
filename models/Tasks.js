const mongoose = require('mongoose')

//doesn't need bcrypt 

const TaskSchema = new mongoose.Schema({
    title: { 
        type: String, 
        required: true, 
        trim: true
    }, 
    dueDate: {
        type: Date
    }, 
    isComplete: {
        type: Boolean, 
        default: false
    }, 
    user: {
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        required: true, 
    },
    course: {
        type: mongoose.Schema.Types.ObjectId, 
        ref: "Course", 
        default: null,
    },
    }, 
    {timestamps: true}
)

module.exports = mongoose.model("Task", TaskSchema)