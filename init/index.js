const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const geocoder = require("../utils/geocoder.js");

main()
  .then(() => {
    console.log("connection successful");
  })
  .catch((err) => console.log(err));

async function main() {
  await mongoose.connect("mongodb://127.0.0.1:27017/Wanderlust");
}

const initDB = async () => {
  await Listing.deleteMany({});

  for (let obj of initData.data) {
    obj.owner = "6a224f04fe77ed812580e96a";

    const geoData = await geocoder.geocode(obj.location);

    if (geoData.length > 0) {
      obj.geometry = {
        type: "Point",
        coordinates: [
          geoData[0].longitude,
          geoData[0].latitude,
        ],
      };
    }

    await Listing.create(obj);
  }

  console.log("data was initialized");
};

initDB().then(() => {
  mongoose.connection.close();
});