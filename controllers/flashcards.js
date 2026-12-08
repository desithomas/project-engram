//controller for the flashcards is going to have to be the one that gets the signed in users cards and the associated courses

const Flashcard = require('../models/Flashcards')
const Course = require('../models/Courses')

exports.getFlashcards = async (req, res) => { 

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