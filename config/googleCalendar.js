const {google} = require("googleapis")

//create the auth client with a function; store the variables inside of it  
const createOAuthClient = () => {
    const clientId = process.env.GOOGLE_CLIENT_ID;

    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

    const redirectUri = process.env.GOOGLE_CALENDAR_REDIRECT_URI;

    //you have to check if they are there, if not then you need an error; use if statement

    if (!clientId || !clientSecret || !redirectUri) {
        throw new Error("Your Google Calendar OAuth settings are not present.")

        
    }

    //if they are there do this
    return new google.auth.OAuth2(clientId, clientSecret, redirectUri)
}



//access scopes
const GOOGLE_CALENDAR_SCOPES = ['https://www.googleapis.com/auth.calendar.events.owned']





module.exports = {GOOGLE_CALENDAR_SCOPES, createOAuthClient}