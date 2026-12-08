
const express = require('express')
const router = express.Router()

router.get('/quizzes', (req, res) => {
    res.render('quiz')
})

module.exports = router