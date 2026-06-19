const express = require("express");
const router = express.Router({ mergeParams: true });

const Booking = require("../models/booking");
const Listing = require("../models/listing");
const { savedRedirectUrl, isLoggedIn } = require("./middleware");
const razorpay = require("../utils/razorpay");


router.post("/", isLoggedIn, async (req, res) => {

    const { checkIn, checkOut, guests } = req.body;

    const listing = await Listing.findById(req.params.id);

    if (new Date(checkOut) <= new Date(checkIn)) {
        req.flash(
          "error",
          "Check-out date must be after check-in date"
        );

        return res.redirect(`/listings/${listing._id}`);
    }

    const existingBooking = await Booking.findOne({
        listing: listing._id,
        checkIn: { $lt: new Date(checkOut) },
        checkOut: { $gt: new Date(checkIn) }
    });

    if (existingBooking) {
        req.flash(
          "error",
          "Selected dates already booked!"
        );

        return res.redirect(`/listings/${listing._id}`);
    }

    const totalDays = Math.ceil(
        (new Date(checkOut) - new Date(checkIn))
        / (1000 * 60 * 60 * 24)
    );

    const totalPrice =
        totalDays * listing.price;

    const options = {
        amount: totalPrice * 100,
        currency: "INR",
        receipt: `receipt_${Date.now()}`
    };

    try {
    const order = await razorpay.orders.create(options);

    res.render("payments/payment", {
        order,
        listing,
        totalPrice,
        checkIn,
        checkOut,
        guests
    });

} catch (err) {
    console.log("RAZORPAY ERROR:");
    console.log(err);

    req.flash("error", "Payment initialization failed");
    res.redirect(`/listings/${listing._id}`);
}
});

router.get(
  "/payment-success",
  isLoggedIn,
  async (req,res)=>{

    const {
      listingId,
      checkIn,
      checkOut,
      guests,
      totalPrice
    } = req.query;

    const booking = new Booking({
        listing: listingId,
        user: req.user._id,
        checkIn,
        checkOut,
        guests,
        totalPrice,
    });

    await booking.save();

    await Listing.findByIdAndUpdate(
      listingId,
      {
        $push:{
          bookings: booking._id
        }
      }
    );

    req.flash(
      "success",
      "Payment Successful & Booking Confirmed!"
    );

    res.redirect(
      `/listings/${listingId}`
    );
});

router.delete("/:bookingId", isLoggedIn, async (req, res) => {

    const { id, bookingId } = req.params;

    const booking = await Booking.findById(bookingId);

    if (!booking) {
        req.flash("error", "Booking not found");
        return res.redirect(`/listings/${id}`);
    }

    // only booking owner can cancel
    if (!booking.user.equals(req.user._id)) {
        req.flash("error", "You are not authorized");
        return res.redirect(`/listings/${id}`);
    }

    await Listing.findByIdAndUpdate(
        id,
        { $pull: { bookings: bookingId } }
    );

    await Booking.findByIdAndDelete(bookingId);

    req.flash(
        "success",
        "Booking Cancelled Successfully!"
    );

    res.redirect(`/listings/${id}`);
});

module.exports = router;