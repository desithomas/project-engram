const express = require("express");
const router = express.Router();

const tasksController = require("../controllers/tasks")

const {ensureAuth, ensureGuest} = require("../middleware/auth")

router.get("/", ensureAuth, tasksController.getTasks)
router.post('/', ensureAuth, tasksController.createTask)
router.post('/:taskId/complete', ensureAuth, tasksController.completeTask)
router.post('/:taskId/edit', ensureAuth, tasksController.updateTask)
router.post('/:taskId/delete', ensureAuth, tasksController.deleteTask)

module.exports = router;
