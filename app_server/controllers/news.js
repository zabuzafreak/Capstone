const news = (req, res) => {
    res.render('news', { title: "News - DCGO Wednesdays" });
};

module.exports = {
    news
};
