const index = (req, res) => {
    res.render('index' , { title: "DCGO Wednesdays"});
};

module.exports = {
    index
}
