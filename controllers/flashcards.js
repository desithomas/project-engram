//controller for the flashcards is going to have to be the one that gets the signed in users cards and the associated courses

const Flashcard = require('../models/Flashcards')
const Course = require('../models/Courses')
const mongoose = require('mongoose')

//GET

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

//CREATE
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

///UPDATE 
exports.updatedFlashcard = async (req, res) => {
    const flashcardId = req.params.flashcardId
    const question = req.body.question?.trim()
    const answer = req.body.answer?.trim()
    const courseId = req.body.courseId?.trim()
 
    if(!mongoose.isValidObjectId(flashcardId)) {
        console.log("[flashcards] Unable to update, there was no valid id for the flashcard")
        return res.redirect('/flashcards')
    }

    const course = await Course.findOne({
        _id: courseId, 
        user: req.user._id,
    }).select('_id')

    if (!course) {
        console.log('[flashcards] Unable to update the flashcard, could not find the course related to this user')
        req.flash('errors', 'Please choose one of your created courses.')
        return res.redirect('/flashcards')
    }

    const updateFlashcard = await Flashcard.findOneAndUpdate({
        _id: req.params.flashcardId,
        user: req.user._id, 
    }, 
{
    $set: {
        question: question,
        answer: answer,
        course: course._id,
    },
}, 
{runValidators: true }
 )
 if (!updateFlashcard) {
    console.log('[flashcards] Unable to update due to no card being found for the user')
    return res.sendStatus(404)
 }

 console.log('[flashcards] Card was updated successfully')
 req.flash('success', 'Flash card was updated ')
 res.redirect('/flashcards')
}


//delete

exports.deleteFlashcard = async (req, res) => {
    const flashcardId = req.params.flashcardId

    if (!mongoose.isValidObjectId(flashcardId)) {
        console.log('[flashcards] Unable to delete the card, the card id was not valid.')
        return res.sendStatus(404)
    }

    const deletedFlashcard = await Flashcard.findOneAndDelete({
        _id: flashcardId,
        user: req.user._id,
    })

    if (!deletedFlashcard) {
        console.log('[Flashcards] Unable to delete, this card could not be found for this user.')
        return res.sendStatus(404)
    }
    console.log('[flashcards] the card was deleted')
    req.flash('success', 'Flashcard was deleted')
    res.redirect('/flashcards')
}