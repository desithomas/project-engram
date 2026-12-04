const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    if (!process.env.DB_STRING) {
        throw new Error('DB_STRING is missing from config/.env')
    }
const conn = await mongoose.connect(process.env.DB_STRING)
console.log(`MongoDB Connected: ${conn.connection.host}`)}
catch (error) {
    console.error ('MongoDB connection failed', error)
process.exit(1)
}
}

module.exports = connectDB