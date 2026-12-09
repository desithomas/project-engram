//Use .env file in config folder
require("dotenv").config({ path: "./config/.env" });

const express = require('express')
const session = require("express-session");
const passport = require("passport");
//node.js middleware for displaying login errors 
const flash = require("express-flash")
const logger = require("morgan")
const app = express()
const {MongoStore} = require('connect-mongo')
const connectDB = require('./config/database')
///Routes
const mainRoutes = require('./routes/main')
const dashboardRoutes = require('./routes/dashboard')

const coursesRoutes = require('./routes/courses')
const tasksRoutes = require("./routes/tasks")
const authRoutes = require("./routes/auth")
const assignmentsRoutes = require("./routes/assignments")
const quizzesRoutes = require('./routes/quizzes')
const flashcardsRoutes = require('./routes/flashcards')

const methodOverride = require("method-override");


//Using EJS for views 
app.set('view engine', "ejs")


// Passport config
require("./config/passport")(passport);



//Static folder
app.use(express.static("public"))

//Body Parsing 
app.use(express.urlencoded({ extended: true}))
app.use(express.json())


//Use forms for put / deletez
app.use(methodOverride((req, res) => req.body?._method));



//Logging
app.use(logger("dev"));


const PORT  = process.env.PORT || 9000

async function startServer() {
    if(!process.env.SESSION_SECRET){
        throw new Error("SESSION_SECRET is missing from config/.env")
    }


await connectDB()

// Setup Sessions - stored in MongoDB
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({ mongoUrl: process.env.DB_STRING})
  })
); 

app.use(passport.initialize())
app.use(passport.session())
app.use((req, res, next) => {
    res.locals.currentUser = req.user
    next()
})
app.use(flash())

//Setup Routes For Which the Server is Listening 
app.use('/', mainRoutes)
app.use('/dashboard', dashboardRoutes)
app.use('/courses', coursesRoutes)
app.use('/tasks', tasksRoutes)
app.use('/', authRoutes)
app.use('/assignments', assignmentsRoutes)
app.use('/quizzes', quizzesRoutes)
app.use('/flashcards', flashcardsRoutes)

app.listen(PORT, () => {
    console.log(`Engram is running on port ${PORT}`)
})
}


startServer().catch((error) => {
    console.error('Server failed to start', error)
    process.exit(1)
})


