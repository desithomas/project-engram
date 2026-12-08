const mongoose = require('mongoose')

//make the Flashcards schema 
 const FlashcardSchema = new mongoose.Schema({
    question: {
        type: String, 
        required: true, 
        trim: true,
    }, 
    answer: {
        type: String, 
        required: true, 
        trim: true,
    }, 
    course: {
        type: mongoose.Schema.Types.ObjectId, 
        ref: "Course", 
        required: true,
    }, 
    user: {
        type: mongoose.Schema.Types.ObjectId, 
        ref: "User", 
        required: true, 
    }
 })

 module.exports = mongoose.model("Flashcard", FlashcardSchema)