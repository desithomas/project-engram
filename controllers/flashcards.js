//controller for the flashcards is going to have to be the one that gets the signed in users cards and the associated courses

const Flashcard = require('../models/Flashcards')
const Course = require('../models/Courses')
const mongoose = require('mongoose')

exports.getFlashcard = async (req, res) => { 
    //have to ask for data, Promise then
    const [courses, flashcards] = await Promise.all([Course.find({
        user: req.user._id
    }).sort({semester: 1, title: 1}).lean(),
Flashcard.find({ 
    user: req.user._id
}).populate({
    path: "course", 
    select: "title semester", 
    match: {
        user: req.user._id
    },
}).sort({ question: 1})
.lean()
])

console.log(({courseCount: courses.length, flashcardCount: flashcards.length}))

res.render("flashcards", {
    title: "Flashcards", 
    user: req.user, courses, 
    flashcards,
    errors: req.flash("errors"), 
    success: req.flash("success"),
})
}

exports.createFlashcard = async (req, res) => {
    const question = req.body.question?.trim()
const answer = req.body.answer?.trim()
const courseId = req.body.courseId?.trim()

if (!question || !answer || !courseId || !mongoose.isValidObjectId(courseId)) {
console.log('[flashcards] Could not create, this was an invalid form field')
req.flash('errors', 'Please enter a question, an answer, and a valid course.')
return res.redirect('/flashcards')
}

const course = await Course.findOne({
    _id: courseId, 
    user: req.user._id
}).select('_id')

if (!course) { 
    console.log('[flashcards] Create did not work, the course could not be found for the user')
    req.flash('errors', 'Please enter a course linked to this user account.')
    return res.redirect('/flashcards')
}

await Flashcard.create({
    question, 
    answer, 
    course: course._id, 
    user: req.user._id
})
console.log('[flashcards] The card was saved.')
req.flash('success', 'Flashcard was saved.')
res.redirect('/flashcards')
}
