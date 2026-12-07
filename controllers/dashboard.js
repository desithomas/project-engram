exports.getDashboard = async (req, res) => {
    res.render("dashboard", {
        title: "Dashboard", 
        user: req.user,
        errors: req.flash("errors"), 
        success: req.flash('success')
    })
}