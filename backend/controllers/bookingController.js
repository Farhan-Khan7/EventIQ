import mongoose from "mongoose";
import bookingModel from "../models/Booking.model.js";
import eventModel from "../models/Event.model.js";
import otpModel from "../models/OTP.model.js";

import { sendBookingEmail, sendOtpEmail } from "../utils/sendMail.js";
import { generateOtp } from "../utils/generateOTP.js";

export const sendBookingOTP = async (req, res) => {
    try {
        const email = req.user.email;
        const otp = generateOtp();

        await otpModel.deleteMany({ email, action: "event_booking" });
        await otpModel.create({ email, otp, action: "event_booking" });

        await sendOtpEmail(email, otp, "event_booking");

        return res.status(200).json({
            success: true,
            message: "OTP sent to your email",
        });
    } catch (error) {
        console.error("sendBookingOTP controller failed:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to send OTP. Please try again.",
        });
    }
};

export const bookEvent = async (req, res) => {
    try {
        const { eventId, otp } = req.body;
        const seats = Number(req.body.seats);

        if (!mongoose.isValidObjectId(eventId)) {
            return res.status(400).json({ success: false, message: "Invalid event id" });
        }
        if (!Number.isInteger(seats) || seats < 1 || seats > 10) {
            return res.status(400).json({ success: false, message: "Seats must be a number between 1 and 10" });
        }
        if (!otp) {
            return res.status(400).json({ success: false, message: "OTP is required" });
        }

        const validOtp = await otpModel.findOne({
            email: req.user.email,
            otp: String(otp).trim(),
            action: "event_booking",
        });
        if (!validOtp) {
            return res.status(401).json({ success: false, message: "Invalid or expired OTP!" });
        }

        const existingBooking = await bookingModel.findOne({
            userId: req.user._id,
            eventId,
            status: { $ne: "cancelled" },
        });
        if (existingBooking) {
            return res.status(400).json({
                success: false,
                message: "You already have a booking for this event",
            });
        }

        // seats check aur ghatana ek hi atomic step me (overbooking nahi hogi)
        const event = await eventModel.findOneAndUpdate(
            { _id: eventId, availableSeats: { $gte: seats }, date: { $gt: new Date() } },
            { $inc: { availableSeats: -seats } },
            { new: true }
        );
        if (!event) {
            return res.status(400).json({
                success: false,
                message: "Event not found, already started, or not enough seats available",
            });
        }

        let booking;
        try {
            booking = await bookingModel.create({
                userId: req.user._id,
                eventId: event._id,
                seats,
                status: "pending",
                paymentStatus: event.ticketPrice === 0 ? "paid" : "not_paid",
                amount: event.ticketPrice * seats,
            });
        } catch (error) {
            // booking fail hui toh seats wapas
            await eventModel.findByIdAndUpdate(eventId, { $inc: { availableSeats: seats } });
            throw error;
        }

        await otpModel.deleteMany({ email: req.user.email, action: "event_booking" });

        return res.status(201).json({
            success: true,
            message: "Booking request submitted. Awaiting admin confirmation.",
            data: { booking },
        });
    } catch (error) {
        console.error("bookEvent controller failed:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to book event",
        });
    }
};

export const confirmBooking = async (req, res) => {
    try {
        if (req.user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Admin access only" });
        }

        const { paymentStatus } = req.body; // "paid" ya "not_paid"

        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid booking id" });
        }
        if (paymentStatus && !["paid", "not_paid"].includes(paymentStatus)) {
            return res.status(400).json({
                success: false,
                message: "paymentStatus must be paid or not_paid",
            });
        }

        // sirf pending booking confirm hogi (seats pehle se hold hain, yahan nahi ghatengi)
        const booking = await bookingModel
            .findOneAndUpdate(
                { _id: req.params.id, status: "pending" },
                { status: "confirmed", ...(paymentStatus && { paymentStatus }) },
                { new: true }
            )
            .populate("userId", "username email")
            .populate("eventId", "title");

        if (!booking) {
            return res.status(400).json({
                success: false,
                message: "Booking not found or it is not pending",
            });
        }

        // mail fail ho toh bhi confirmation na ruke
        try {
            await sendBookingEmail(
                booking.userId.email,
                booking.userId.username,
                booking.eventId.title
            );
        } catch (mailError) {
            console.error("Booking confirmation email failed:", mailError);
        }

        return res.status(200).json({
            success: true,
            message: "Booking confirmed successfully",
            data: { booking },
        });
    } catch (error) {
        console.error("confirmBooking controller failed:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to confirm booking",
        });
    }
};

export const getMyBookings = async (req, res) => {
    try {
        const bookings =
            req.user.role === "admin"
                ? await bookingModel
                      .find()
                      .populate("eventId")
                      .populate("userId", "username email")
                      .sort({ createdAt: -1 })
                : await bookingModel
                      .find({ userId: req.user._id })
                      .populate("eventId")
                      .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Bookings fetched successfully!",
            data: { bookings },
        });
    } catch (error) {
        console.error("getMyBookings controller failed:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to fetch bookings",
        });
    }
};

// user apni booking cancel kare, ya admin kisi ki bhi (reject ke liye bhi yahi)
export const cancelBooking = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({ success: false, message: "Invalid booking id" });
        }

        const booking = await bookingModel.findById(req.params.id);
        if (!booking) {
            return res.status(404).json({ success: false, message: "Booking not found" });
        }

        const isOwner = booking.userId.toString() === req.user._id.toString();
        if (!isOwner && req.user.role !== "admin") {
            return res.status(403).json({ success: false, message: "Not authorized" });
        }

        // atomic: double cancel pe seats do baar wapas na hon
        const cancelled = await bookingModel.findOneAndUpdate(
            { _id: booking._id, status: { $ne: "cancelled" } },
            { status: "cancelled" },
            { new: true }
        );
        if (!cancelled) {
            return res.status(400).json({ success: false, message: "Already cancelled" });
        }

        await eventModel.findByIdAndUpdate(booking.eventId, {
            $inc: { availableSeats: booking.seats },
        });

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
        });
    } catch (error) {
        console.error("cancelBooking controller failed:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to cancel booking",
        });
    }
};