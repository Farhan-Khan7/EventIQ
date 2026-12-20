import { Router } from 'express';
import { getEvents, getEventById, createEvent, updateEvent, deleteEvent } from '../controllers/eventController.js'
import { isAdmin, isLoggedIn } from '../middleware/auth.middleware.js';



const router = Router();

router.get('/', getEvents);
router.get('/:id', getEventById);
router.post('/create-events', isLoggedIn, isAdmin, createEvent);
router.put('/:id', isLoggedIn, isAdmin, updateEvent);
router.delete('/:id', isLoggedIn, isAdmin, deleteEvent);

export default router