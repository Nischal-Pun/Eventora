const Event = require('../Models/Event');

exports.getAllEvents = async (req, res) => {
    try {
        const filters = {};
        if (req.query.category) {
            filters.category = req.query.category;
        }
        if (req.query.location) {
            filters.location = req.query.location;
        }

        const events = await Event.find();
        res.json(events);
    } catch (error) {
        res.status(500),json({error: error.message});
    }
};