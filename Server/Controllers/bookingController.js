const Booking = require('./Models/bookings.js');
const OTP = require('../Models/OPT');
const Event = require('../Models/Event');
const { sendOTPEmail, sendBookingEmail } = require('../Utils/email');

const generateOTP = () => {
    return Math.floor(100000 + Math.random() * 900000).toString();
};

exports.sendBookingOTP = async (req, res) => {
    const otp = generateOTP();
    await OTP.findOneAndDelete({email: req.user.email, action: 'event_booking'});
    await OTP.create({email: req.user.email, otp, action: 'event_booking'});
    await sendOTPEmail(req.user.email, otp, 'event_booking');
    res.json({message: 'OTP sent to email'});
};

exports.bookEvent = async (req, res) => {
    const {eventID, otp} = req.body;
    const eventId = eventID;

    const otpRecord = await OTP.findOne({email: req.user.email, otp, action: 'event_booking'});
    if(!otpRecord) {
        return res.status(400).json({error: 'Invalid or expired OTP'});
    }

    const event = await Event.findById(eventId);
    if(!event) {
        return res.status(400).json({error: 'Event not found'});
    }

    if(event.totalSeats <= 0) {
        return res.status(400).json({error: 'No Seats available'});        
    }

    const existingBooking = await Booking.findOne({userId: req.user._id, eventId});
    if(existingBooking) {
        return res.status(400).json({error: 'You have already booked this event'});
    }

    const booking = await Booking.create({
        userId: req.user._id,
        eventId,
        status: 'pending',
        paymentStatus: 'non_paid',
        amount: event.ticketPrice
    });

    await OTP.deleteMany({email: req.user.email, action: 'event_booking'});
    await sendBookingEmail(req.user.email, event.title, booking._id);
    res.status(202).json({message: 'Booking created. Please check your email for confirmation'});
};

exports.confirmBooking = async (req, res) => {
    const paymentStatus = req.body.paymentStatus;
    if(!['paid', 'non_paid'].includes(paymentStatus)) {
        return res.status(400).json({error: 'Invalid payment status'});
    }

    const booking = await Booking.findById(req.params.id).populate('eventId');
    if(!booking) {
        return res.status(400).json({error: 'Booking not found'});
    }

    if(booking.status === 'confirmed') {
        return res.status(400).json({error: 'Booking is already confirmed'});
    }

    const event = await Event.findById(booking.eventId._id);
    if(!event) {
        return res.status(400).json({error: 'Event not found'});
    }

    if(event.totalSeats <= 0) {
        return res.status(400).json({error: 'No seats available'});
    }

    booking.status = 'confirmed';
    booking.paymentStatus = paymentStatus;
    await booking.save();

    event.totalSeats -= 1;
    await event.save();

    // Admin confirms booking, send email to user
    await sendBookingEmail(req.user.email, event.title, booking._id);

    res.json({message: 'Booking confirmed'});
};

exports.getMyBookings = async (req, res) => {
    const bookings = await Booking.find({userId: req.user._id});
    res.json(bookings);
};

exports.cancelBooking = async (req, res) => {
    const booking = await Booking.findById(req.params.id).populate('eventId');
    if(!booking) {
        return res.status(400).json({error: 'Booking not found'});
    }

    if(booking.userId.toString() !== req.user._id.toString()) {
        return res.status(403).json({error: 'Unauthorized'});
    }

    const wasConfirmed = booking.status === 'confirmed';
    booking.status = 'cancelled';
    await booking.save();

    if(wasConfirmed) {
        const event = await Event.findById(booking.eventId._id);
        if(event) {
            event.totalSeats += 1;
            await event.save();
        }
    }

    await booking.deleteOne();
    res.json({message: 'Booking cancelled'});
};