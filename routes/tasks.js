const express = require("express");
const router = express.Router();

const tasksController = require("../controllers/tasks")

const {ensureAuth, ensureGuest} = require("../middleware/auth")

router.get("/", ensureAuth, tasksController.getTasks)
router.post('/', ensureAuth, tasksController.createTask)

module.exports = router;
