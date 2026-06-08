const eventsEndpoint = "http://localhost:3000/api/events";
const options = {
    method: "GET",
    headers: {
        Accept : "application/json",
    },
};

const events = async function (req, res) {
    await fetch(eventsEndpoint, options)
        .then((res) => res.json())
        .then((json) =>{
            let message = null;
            if (!(json instanceof Array)) {
                message = "API lookup error";
                json = [];
            } else {
                if (!json.length) {
                    message = "No events exist in our database!";
                }
            }
            res.render("events", { title: "DCGO Wednesdays", events: json, message });
        })
        .catch((err) => res.status(500).send(err.message));
};

const eventDetail = async function (req, res) {
    const eventCode = encodeURIComponent(req.params.eventCode);

    try {
        const [eventResponse, standingsResponse] = await Promise.all([
            fetch(`${eventsEndpoint}/${eventCode}`, options),
            fetch(`${eventsEndpoint}/${eventCode}/standings`, options)
        ]);

        if (!eventResponse.ok) {
            return res.status(eventResponse.status).render("error", {
                message: "Event not found"
            });
        }

        const event = await eventResponse.json();
        const standingsJson = standingsResponse.ok ? await standingsResponse.json() : null;
        const standings = standingsJson && standingsJson.standings ? standingsJson.standings : [];
        const rounds = standingsJson && standingsJson.rounds ? standingsJson.rounds : [];

        res.render("event-detail", {
            title: `${event.name} - DCGO Wednesdays`,
            event,
            standings,
            rounds,
            standingsMessage: standings.length ? null : "No standings have been generated for this event yet."
        });
    } catch (err) {
        res.status(500).send(err.message);
    }
};

module.exports = {
    events,
    eventDetail
};
