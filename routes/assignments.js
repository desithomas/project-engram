 const express = require("express")
 const router = express.Router()
 const assignmentsController = require("../controllers/assignments")
 const {ensureAuth} = require("../middleware/auth")
 const upload = require('../middleware/multer')

 router.get("/", ensureAuth, assignmentsController.getAssignments)
 router.get("/:assignmentId/files/:fileId", ensureAuth, assignmentsController.downloadAssignmentFile
 )

 router.put("/:assignmentId", ensureAuth, assignmentsController.updateAssignment)
 router.delete("/:assignmentId", ensureAuth, assignmentsController.deleteAssignment)

 const parseAssignmentFiles = upload.array("files", 6)

 router.post("/", ensureAuth, (req, res, next) => {
    parseAssignmentFiles(req, res, error => {
        if (error){
            const message = error.code === 'LIMIT_FILE_SIZE' ? "Individual files all have a max size of 10MB. " : error.code === "LIMIT_FILE_COUNT" || error.code === "LIMIT_UNEXPECTED_FILE" ? "You can upload 6 files max" : error.message
            req.flash("errors", message)
            return res.redirect("/assignments")
        }
        next()
    })
 }, assignmentsController.createAssignment)

 router.post('/:assignmentId/complete',  ensureAuth, assignmentsController.completeAssignment)

 module.exports = router