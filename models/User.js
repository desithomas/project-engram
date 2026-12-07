const bcrypt = require("bcrypt");
const mongoose = require("mongoose");

const UserSchema = new mongoose.Schema({
  userName: { type: String, unique: true },
  email: { type: String, unique: true },
  password: String,
  googleCalendarTokens:{
    encryptedRefreshToken: String, 
     iv: String,
    authTag: String, 
  }, 
  publicGoogleCalendarId: {
    type: String, 
    trim: true,
  }
});

// Password hash middleware.

UserSchema.pre("save", async function () {
    const user = this
    if (!user.isModified("password")) {
        return
    }

    const salt = await bcrypt.genSalt(10)
    user.password = await bcrypt.hash(user.password, salt)
})


// Helper method for validating user's password.

UserSchema.methods.comparePassword = function (candidatePassword){ 
    return bcrypt.compare(candidatePassword, this.password)
}



module.exports = mongoose.model("User", UserSchema);
