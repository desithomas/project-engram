const { google } = require("googleapis")
const {
    createOAuthClient,
    decryptGoogleCalendarRefreshToken,
} = require("../config/googleCalendar")

exports.getCalendar = (req, res) => {
    res.render("calendar", {
        title: "Calendar",
        isGoogleCalendarConnected: Boolean(
            req.user.googleCalendarTokens?.encryptedRefreshToken,
        ),
        publicGoogleCalendarId: req.user.publicGoogleCalendarId || "",
        googleCalendarApiKey: process.env.GOOGLE_CALENDAR_API_KEY || "",
        errors: req.flash("errors"),
        success: req.flash("success"),
    })
}

exports.getGoogleCalendarEvents = async (req, res, next) => {
    const startValue = req.query.start
    const endValue = req.query.end
    let startDate = null
    let endDate = null

    if (typeof startValue === "string") {
        startDate = new Date(startValue)
    }

    if (typeof endValue === "string") {
        endDate = new Date(endValue)
    }

    if (
        !startDate ||
        !endDate ||
        Number.isNaN(startDate.getTime()) ||
        Number.isNaN(endDate.getTime()) ||
        startDate >= endDate
    ) {
        return res.status(400).json({ error: "A valid calendar date range is required." })
    }

    if (!req.user.googleCalendarTokens?.encryptedRefreshToken) {
        return res.status(403).json({ error: "Connect Google Calendar to view events." })
    }

    try {
        const oauthClient = createOAuthClient()
        oauthClient.setCredentials({
            refresh_token: decryptGoogleCalendarRefreshToken(
                req.user.googleCalendarTokens,
            ),
        })

        const calendar = google.calendar({ version: "v3", auth: oauthClient })
        const googleCalendarEvents = []
        let pageToken

        do {
            const response = await calendar.events.list({
                calendarId: "primary",
                timeMin: startDate.toISOString(),
                timeMax: endDate.toISOString(),
                singleEvents: true,
                orderBy: "startTime",
                maxResults: 2500,
                pageToken,
            })

            const pageEvents = response.data.items || []
            for (const event of pageEvents) {
                googleCalendarEvents.push(event)
            }

            pageToken = response.data.nextPageToken
        } while (pageToken)

        const calendarEvents = []
        for (const event of googleCalendarEvents) {
            if (event.status === "cancelled" || !event.start) {
                continue
            }

            let eventStart = event.start.dateTime
            if (!eventStart) {
                eventStart = event.start.date
            }

            if (!eventStart) {
                continue
            }

            let eventEnd
            if (event.end) {
                eventEnd = event.end.dateTime || event.end.date
            }

            calendarEvents.push({
                id: event.id,
                title: event.summary || "(No title)",
                start: eventStart,
                end: eventEnd,
                allDay: Boolean(event.start.date),
            })
        }

        return res.json(calendarEvents)
    } catch (error) {
        return next(error)
    }
}

exports.savePublicCalendarId = async (req, res, next) => {
    const calendarId = typeof req.body.publicGoogleCalendarId === "string" ? req.body.publicGoogleCalendarId.trim() : ""

    if (!calendarId) {
        req.flash("errors", "Enter a Google Calendar ID, pretty, pretty please. You need it.")
        return res.redirect("/calendar")
    }

    try { 
        req.user.publicGoogleCalendarId = calendarId
        await req.user.save()

        req.flash("success", "The calendar Id was saved.")
        return res.redirect('/calendar')
    } catch (error) {
        return next(error)
    }
}

