const express = require('express')
const router = express.Router()
const flashcardsController = require('../controllers/flashcards.js')
const {ensureAuth } = require('../middleware/auth')


//UPDATE
router.get('/',(req, res, next) => {console.log('[flashcards] GET /flashcards matching'); next()} , ensureAuth, flashcardsController.getFlashcard)

router.get('/study', ensureAuth, flashcardsController.studyFlashcards)

router.post('/:flashcardId/review', ensureAuth, flashcardsController.reviewFlashcard)


//POST
router.post('/', 
    (req, res, next) => 
        {console.log('[flashcards] POST /flashcards are matched'); next()

        }, ensureAuth, flashcardsController.createFlashcard)

//PUT
router.put('/:flashcardId', (req, res, next) => {
    console.log('[flashcards] PUT /flashcards/:flashcardId was matched'); next()

}, ensureAuth, flashcardsController.updatedFlashcard)

//Delete

router.delete('/:flashcardId', (req, res, next) => {
    console.log('[flashcards] DELETE /flashcards/:flashcardId matched!'); next()
}, ensureAuth, flashcardsController.deleteFlashcard)

module.exports = router