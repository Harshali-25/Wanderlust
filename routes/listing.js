const express = require("express");
const router = express.Router();
const wrapAsync = require("../utils/wrapAsync.js");
const { listingSchema, reviewSchema } = require("../schema.js");
const ExpressError = require("../utils/ExpressError.js");
const Listing = require("../models/listing.js");
const { isLoggedIn, isOwner, validateListing,} = require("./middleware.js");
const listingController = require("../controllers/listings.js");
const multer = require("multer");
const {storage} = require("../cloudConfig.js");
const upload= multer({storage});



router
.route("/")
.get(wrapAsync(listingController.index))           //Index route
.post(                                            //Create route
  isLoggedIn,
  upload.single('listing[image]'),
  validateListing,
  wrapAsync(listingController.createListing),
);


//New route
router.get("/new", isLoggedIn, listingController.renderNewForm);


router.get("/search", async (req, res) => {
  const search = req.query.q;

  const listings = await Listing.find({
    $or: [
      { title: { $regex: search, $options: "i" } },
      { location: { $regex: search, $options: "i" } },
      { country: { $regex: search, $options: "i" } }
    ]
  });

  res.render("listings/index", {
    allListings: listings
  });
});


router
.route("/:id")
.get(wrapAsync(listingController.showListing))   //Show route
.put(                                            //Update route
  isLoggedIn,
  isOwner,
  upload.single('listing[image]'),
  validateListing,
  wrapAsync(listingController.updateListing),
)
.delete(                                        //Delete route
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.destroyListing),
)

 
//Edit route
router.get(
  "/:id/edit",
  isLoggedIn,
  isOwner,
  wrapAsync(listingController.renderEditForm),
);

module.exports = router;
