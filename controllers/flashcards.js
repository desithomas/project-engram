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

const decks = courses.map(course => ({
    ...course,
    flashcards: flashcards.filter(card =>
        card.course && String(card.course._id) === String(course._id))
}))

console.log(({courseCount: courses.length, flashcardCount: flashcards.length}))

res.render("flashcards", {
    title: "Flashcards", 
    user: req.user, courses, 
    decks,
    errors: req.flash("errors"), 
    success: req.flash("success"),
})
}

//STUDY
exports.studyFlashcards = async (req, res) => {
    const courseId = req.query.courseId

    if (courseId && !mongoose.isValidObjectId(courseId)) {
        req.flash('errors', 'Please choose a valid course.')
        return res.redirect('/flashcards/study')
    }

    const courses = await Course.find({
        user: req.user._id
    }).sort({semester: 1, title: 1}).lean()

    let selectedCourse = null

    if (courseId) {
        selectedCourse = courses.find(course => String(course._id) === courseId)

        if (!selectedCourse) {
            return res.sendStatus(404)
        }
    }

    const dueFilter = {
        user: req.user._id,
        $or: [
            { nextReviewAt: { $lte: new Date() } },
            { nextReviewAt: { $exists: false } },
        ],
    }

    if (selectedCourse) {
        dueFilter.course = selectedCourse._id
    }

    const cards = await Flashcard.find(dueFilter)
        .populate({
            path: 'course',
            select: 'title semester',
            match: { user: req.user._id },
        })
        .sort({ nextReviewAt: 1, _id: 1 })
        .lean()

    const reviewCategories = [
        { box: 1, title: 'New or needs practice', cards: [] },
        { box: 2, title: 'Remembered once', cards: [] },
        { box: 3, title: 'Remembered twice or more', cards: [] },
    ]

    cards.forEach(card => {
        const cardBox = Math.min(card.reviewBox || 1, 3)
        const category = reviewCategories.find(item => item.box === cardBox)

        if (category) {
            category.cards.push(card)
        }
    })

    const dueCount = cards.length

    res.render('flashcard-study', {
        title: 'Study Flashcards',
        user: req.user,
        courses,
        selectedCourse,
        reviewCategories,
        dueCount,
        errors: req.flash('errors'),
        success: req.flash('success'),
    })
}

exports.reviewFlashcard = async (req, res) => {
    const flashcardId = req.params.flashcardId
    const courseId = req.body.courseId?.trim()
    const wasCorrect = req.body.wasCorrect

    if (!mongoose.isValidObjectId(flashcardId)) {
        return res.sendStatus(404)
    }

    if (courseId && !mongoose.isValidObjectId(courseId)) {
        return res.sendStatus(400)
    }

    if (wasCorrect !== 'true' && wasCorrect !== 'false') {
        req.flash('errors', 'Choose whether you remembered the answer.')
        return res.redirect('/flashcards/study')
    }

    const card = await Flashcard.findOne({
        _id: flashcardId,
        user: req.user._id,
    })

    if (!card) {
        return res.sendStatus(404)
    }

    if (courseId && String(card.course) !== courseId) {
        return res.sendStatus(400)
    }

    if (card.nextReviewAt && card.nextReviewAt > new Date()) {
        req.flash('errors', 'This card is not due to be reviewed yet.')

        if (courseId) {
            return res.redirect(`/flashcards/study?courseId=${courseId}`)
        }

        return res.redirect('/flashcards/study')
    }

//flashcards current box it is sitting in; the math is the is the min and the max box 1 and box 3
    let currentBox = Math.min(card.reviewBox || 1, 3)
    let nextBox = currentBox
    let daysUntilReview = 1

    if (wasCorrect === 'true') {
        if (currentBox === 1) {
            nextBox = 2
            daysUntilReview = 1
        } else if (currentBox === 2) {
            nextBox = 3
            daysUntilReview = 3
        } else {
            nextBox = 3
            daysUntilReview = 7
        }

        card.correctAnswers = (card.correctAnswers || 0) + 1
    } else {
        nextBox = 1
        card.incorrectAnswers = (card.incorrectAnswers || 0) + 1
    }


    //date system
    const reviewedAt = new Date()
    const nextReviewAt = new Date()
    nextReviewAt.setDate(nextReviewAt.getDate() + daysUntilReview)

    card.reviewBox = nextBox
    card.nextReviewAt = nextReviewAt
    card.lastReviewedAt = reviewedAt
    card.lastReviewedCorrect = wasCorrect === 'true'

    await card.save()

    req.flash('success', 'Your review was saved.')

    if (courseId) {
        return res.redirect(`/flashcards/study?courseId=${courseId}`)
    }

    res.redirect('/flashcards/study')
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