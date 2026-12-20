import eventModel from "../models/Event.model.js";

export const getEvents = async (req, res) => {
    try {
        const filters = {};
        if (req.query.category) filters.category = req.query.category;
        if (req.query.search) filters.title = { $regex: req.query.search, $options: 'i' };

        const events = await eventModel.find(filters).populate('createdBy', 'name email');

        if (!events) {
            return res.status(404).json({
                success: false,
                message: "events not found!",
            })
        }

        return res.status(200).json({
            success: true,
            message: "events fetched successfully!",
            data: {
                events
            }
        })


    } catch (error) {
        console.log(`get events controller failed ${error}`)
        res.status(500).json({
            success: false,
            message: 'Server Error', error: error.message
        });
    }
};

export const getEventById = async (req, res) => {
    try {
        const event = await eventModel.findById(req.params.id).populate('createdBy', 'name email');

        if (!event) return res.status(404).json({
            message: 'Event not found'
        });

        return res.status(200).json({
            success: true,
            message: "Event fetched successfully!",
            data: {
                event
            }
        })
    } catch (error) {
        console.log(`getEventById events controller failed ${error}`)
        res.status(500).json({
            success: false,
            message: 'Server Error', error: error.message
        });
    }
};

export const createEvent = async (req, res) => {
    try {
        const { title, description, date, location, category, totalSeats, ticketPrice, image } = req.body;

        if (
            !title ||
            !description ||
            !date ||
            !location ||
            !category ||
            totalSeats == null ||
            ticketPrice == null ||
            !image
        ) {
            return res.status(401).json({
                success: false,
                message: "All fields are required !"
            })
        }

        const event = await eventModel.create({
            title,
            description,
            date,
            location,
            category,
            totalSeats,
            availableSeats: totalSeats,
            ticketPrice: ticketPrice || 0,
            image: image || '',
            createdBy: req.user.id
        });

        return res.status(201).json({
            success: true,
            message: "Event Created Successfully !",
            data: {
                event
            }
        })
    } catch (error) {
        console.log(`create events controller failed ${error}`)
        res.status(500).json({
            success: false,
            message: 'Server Error', error: error.message
        });
    }
};

export const updateEvent = async (req, res) => {
    try {
        const event = await eventModel.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true }
        );

        if (!event) return res.status(404).json({
            success: false,
            message: 'Event not found'
        });
        return res.status(200).json({
            success : true,
            message : "Event Update Successfully!",
            data : {
                event
            }
        })
    } catch (error) {
        console.log(`create events controller failed ${error}`)
        res.status(500).json({
            success: false,
            message: 'Server Error', error: error.message
        });
    }
};

export const deleteEvent = async (req, res) => {
    try {
        const event = await eventModel.findByIdAndDelete(req.params.id);

        if (!event) return res.status(404).json({
            success: false,
            message: 'Event not found'
        });

        res.json({
            success: true,
            message: "Event Deleted successfully!"
        })
    } catch (error) {
        console.log(`create events controller failed ${error}`)
        res.status(500).json({
            success: false,
            message: 'Server Error', error: error.message
        });
    }
};