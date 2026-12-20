import bookingModel from "../models/Booking.model.js";
import eventModel from "../models/Event.model.js";
import userModel from "../models/User.model.js";
import otpModel from "../models/OTP.model.js";

import { sendBookingEmail, sendOtpEmail } from "../utils/sendMail.js"
import { generateOtp } from "../utils/generateOTP.js"


export const sendBookingOTP = async (req, res) => {
    try {
        const email = req.user.email;
        const otp = generateOtp();

        await otpModel.deleteMany({
            email,
            action: "event_booking"
        });

        await otpModel.create({
            email,
            otp,
            action: "event_booking"
        });

        await sendOtpEmail(email, otp, "event_booking");

        return res.status(200).json({
            success: true,
            message: "OTP sent to your email",
        });

    } catch (error) {
        console.error("Send booking OTP controller failed:", error);
        return res.status(500).json({
            success: false,
        });
    }
};


export const bookEvent = async (req, res) => {

    try {

        const { eventId, otp } = req.body

        const validOtp = await otpModel.findOne({
            email: req.user.email,
            otp,
            action: "event_booking"
        })

        if (!validOtp) {
            return res.status(401).json({
                success: false,
                message: "Invalid OTP!"
            })
        }

        const event = await Event.findById(eventId);

        if (!event) return res.status(404).json({
            success: false,
            message: 'Event not found'
        });

        if (event.availableSeats <= 0) {
            return res.status(404).json({
                success: false,
                message: 'Seats not available!'
            });
        }

        const existingBooking = await Booking.findOne({ userId: req.user.id, eventId });

        if (existingBooking && existingBooking.status !== 'cancelled') {
            return res.status(400).json({
                success: true,
                message: 'Already booked or pending'
            });
        }

        const booking = await bookingModel.create({
            userId: req.user.id,
            eventId,
            status: 'pending',
            paymentStatus: 'not_paid',
            amount: event.ticketPrice
        });


        await otpModel.deleteMany({ _id: validOtp._id });

        res.status(201).json({
            success: true,
            message: 'Booking request submitted', booking
        });

    } catch (error) {
        console.error("bookevent controller failed:", error);
        return res.status(500).json({
            success: false,
        });
    }
};


export const confirmBooking = async (req, res) => {
    try {
        const { paymentStatus } = req.body; // 'paid' or 'not_paid'
        const booking = await bookingModel.findById(req.params.id).populate('userId').populate('eventId');

        if (!booking) return res.status(404).json({
            success: false,
            message: 'Booking not found'
        });

        if (booking.status === 'confirmed') return res.status(400).json({
            success: true,
            message: 'Booking is already confirmed'
        });

        const event = await eventModel.findById(booking.eventId._id);
        if (event.availableSeats <= 0) {
            return res.status(400).json({
                success: true,
                message: 'No seats available to confirm this booking'
            });
        }

        booking.status = 'confirmed';


        if (paymentStatus) {
            booking.paymentStatus = paymentStatus;
        }
        await booking.save();

        event.availableSeats -= 1;
        await event.save();

        // Send email on admin confirmation
        await sendBookingEmail(booking.userId.email, booking.userId.name, booking.eventId.title);

        res.json({
            success: true,
            message: 'Booking confirmed successfully',
            data: {
                booking
            }
        });
    } catch (error) {
        console.error("confirm booking controller failed:", error);
        return res.status(500).json({
            success: false,
        });
    }
};


export const getMyBookings = async (req, res) => {
    try {
        const bookings = req.user.role === 'admin'
            ? await bookingModel.find().populate('eventId').populate('userId', 'name email').sort({ createdAt: -1 })
            : await bookingModel.find({ userId: req.user.id }).populate('eventId').sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            message: "booking fetched successfully!",
            data: {
                bookings
            }
        })
    } catch (error) {
        console.error("getMyBooking controller failed:", error);
        return res.status(500).json({
            success: false,
        });
    }
};

export const cancelBooking = async (req, res) => {
    try {
        const booking = await bookingModel.findById(req.params.id);
        if (!booking) return res.status(404).json({
            success: false,
            message: 'Booking not found'
        });

        if (booking.userId.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({
                success: false,
                message: 'Not authorized'
            });
        }

        if (booking.status === 'cancelled') return res.status(400).json({
            success: false,
            message: 'Already cancelled'
        });

        const wasConfirmed = booking.status === 'confirmed';

        booking.status = 'cancelled';
        await booking.save();

        // Only restore the seat if it was actually confirmed and deducted

        if (wasConfirmed) {
            const event = await Event.findById(booking.eventId);
            if (event) {
                event.availableSeats += 1;
                await event.save();
            }
        }

        res.json({
            success: true,
            message: 'Booking cancelled successfully'
        });
    } catch (error) {
        console.error("cancle booking controller failed:", error);
        return res.status(500).json({
            success: false,
        });
    };

}