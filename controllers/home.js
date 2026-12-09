//homepage requests should go here 

module.exports = {
  getIndex: (req, res) => {
    res.render("index.ejs", {
      title: "Engram | Academic planning",
    }); //send html to the browser
  },
};
