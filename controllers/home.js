//homepage requests should go here 

module.exports = {
  getIndex: (req, res) => {
    res.render("index.ejs"); //send html to the browser
  },
};
