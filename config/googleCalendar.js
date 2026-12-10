//for the google calendar

const {google} = require("googleapis")
const crypto = require('crypto')

//create the auth client with a function; store the variables inside of it  
const createOAuthClient = () => {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = process.env.GOOGLE_CALENDAR_REDIRECT_URI;

        //you have to check if they are there, if not then you need an error; use if statement

    if (!clientId || !clientSecret || !redirectUri) {
        throw new Error("Your Google Calendar OAuth settings are not present.")

    }
return new google.auth.OAuth2(clientId, clientSecret, redirectUri)
}

const getTokenEncryptionKey = () => {
    const key = process.env.GOOGLE_TOKEN_ENCRYPTION_KEY

    if (!key || !/^[0-9a-f]{64}$/i.test(key)){
        throw new Error('Your GOOGLE_TOKEN_ENCRYPTION_KEY needs to be a 32 byte key in hex format')
    }

    return Buffer.from(key, 'hex')
}

const encryptGoogleCalendarRefreshToken = (refreshToken) => {
    const iv= crypto.randomBytes(12)
    const cipher = crypto.createCipheriv("aes-256-gcm", getTokenEncryptionKey(), iv)

    const encryptedToken = Buffer.concat([
        cipher.update(refreshToken, 'utf8'),
        cipher.final(),
    ])

    return {
        encryptedRefreshToken: encryptedToken.toString('hex'),
        iv: iv.toString('hex'),
        authTag: cipher.getAuthTag().toString('hex'),
    }
}

const decryptGoogleCalendarRefreshToken = (token) => {
    if (
        !token ||
        typeof token.encryptedRefreshToken !== "string" ||
        typeof token.iv !== "string" ||
        typeof token.authTag !== "string"
    ) {
        throw new Error("The stored Google Calendar refresh token is incomplete.")
    }

    const decipher = crypto.createDecipheriv(
        "aes-256-gcm",
        getTokenEncryptionKey(),
        Buffer.from(token.iv, "hex"),
    )
    decipher.setAuthTag(Buffer.from(token.authTag, "hex"))

    const encryptedRefreshToken = Buffer.from(
        token.encryptedRefreshToken,
        "hex",
    )
    const decryptedRefreshToken = Buffer.concat([
        decipher.update(encryptedRefreshToken),
        decipher.final(),
    ])

    return decryptedRefreshToken.toString("utf8")
}

const googleCalendarScopes = [
    "https://www.googleapis.com/auth/calendar.events.owned.readonly",
]

module.exports = {
    googleCalendarScopes,
    createOAuthClient,
    decryptGoogleCalendarRefreshToken,
    encryptGoogleCalendarRefreshToken,
}