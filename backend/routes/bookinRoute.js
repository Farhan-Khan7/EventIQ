import { Router } from "express";
import { bookEvent, confirmBooking, getMyBookings, cancelBooking, sendBookingOTP } from "../controllers/bookingController.js"
import {isLoggedIn , isAdmin} from "../middleware/auth.middleware.js"


const router = Router();

router.post('/', isLoggedIn, bookEvent);
router.post('/send-otp', isLoggedIn, sendBookingOTP);
router.get('/my', isLoggedIn, getMyBookings);
router.put('/:id/confirm', isLoggedIn, isAdmin, confirmBooking);
router.delete('/:id', isLoggedIn, cancelBooking);

export default router