const multer = require("multer");
const path = require("path");
const os = require("node:os")
const crypto = require("node:crypto")

//changed to this format bc althouugh the checker below works fine, it is easier to do it this way rather than trying to keep adding to a chain of comparisons, long term; easier to just maintain a list
const acceptingExtensions = new Set([
  ".pdf", ".py", ".md", ".docx", ".csv", ".txt", ".doc", ".png", ".jpg", ".jpeg", ".qmd", ".heic", ".r", ".rmd", ".rproj", ".rdata", ".rds"
])

module.exports = multer({
  storage: multer.diskStorage({ 
    destination: (_req, _file, cb) => cb(null, os.tmpdir()), 
    filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase()
    cb(null, `${crypto.randomUUID()}${ext}`)
    }, 
  }), 
  limits: {
    files: 6, 
    fileSize: 10 * 1024 * 1024,
  }, 
   
  fileFilter: (_req, file, cb) =>  {
    const ext = path.extname(file.originalname).toLowerCase()
  
    if (!acceptingExtensions.has(ext)) {
return cb(new Error("File type is not supported"))
    }
      
    
cb(null, true)
  }, 
})

    //check that your media provider allows all file formats listed to be uploaded 
//     if (ext !== ".jpg" && ext !== ".jpeg" && ext !== ".png") {
//       cb(new Error("File type is not supported"), false);
//       return;
//     }
//     cb(null, true);
//   },
// });
