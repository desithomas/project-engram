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
    },
    reviewBox: {
        type: Number,
        default: 1,
        min: 1,
        max: 3,
    },
    nextReviewAt: {
        type: Date,
        default: Date.now,
    },
    correctAnswers: {
        type: Number,
        default: 0,
        min: 0,
    },
    incorrectAnswers: {
        type: Number,
        default: 0,
        min: 0,
    },
    lastReviewedAt: {
        type: Date,
    },
    lastReviewedCorrect: {
        type: Boolean,
    },
 })

 module.exports = mongoose.model("Flashcard", FlashcardSchema)