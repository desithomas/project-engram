exports.getCalendar = (req, res, next) => { 
    const googleCalendarApiKey = process.env.GOOGLE_CALENDAR_API_KEY

    if (!googleCalendarApiKey) {
        return next (new Error("Your Google Calendar Api key was not found in your .env file. Ensure that your .env is located in your /config folder and contains your key. Do not expose your key."))
    }
    res.render("calendar", {
        title: "Calendar", 
        publicGoogleCalendarId: req.user.publicGoogleCalendarId || "", 
        googleCalendarApiKey, 
        errors: req.flash('errors'), 
        success: req.flash('success')
    })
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

