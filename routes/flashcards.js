const express = require('express')
const router = express.Router()
const flashcardsController = require('../controllers/flashcards.js')
const {ensureAuth } = require('../middleware/auth')

router.get('/',(req, res, next) => {console.log('[flashcards] GET /flashcards matching'); next()} , ensureAuth, flashcardsController.getFlashcards)

module.exports = router