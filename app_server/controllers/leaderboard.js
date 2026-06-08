const leaderboardEndpoint = "http://localhost:3000/api/leaderboard";
const options = {
    method: "GET",
    headers: {
        Accept : "application/json",
    },
};

const leaderboard = async (req, res) => {
    await fetch(leaderboardEndpoint, options)
        .then((res) => res.json())
        .then((json) =>{
            let message = null;
            if (!(json instanceof Array)) {
                message = "API lookup error";
                json = [];
            } else {
                if (!json.length) {
                    message = "No tournament results have been reported yet.";
                }
            }
            res.render("leaderboard", { title: "Leaderboard - DCGO Wednesdays", leaders: json, message });
        })
        .catch((err) => res.status(500).send(err.message));
};

module.exports = {
    leaderboard
};
