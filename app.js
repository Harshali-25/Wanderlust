const express= require("express");
const app= express();
const mongoose= require("mongoose");
const path= require("path");
const Listing= require("./models/listing.js");
const methodOverride= require("method-override");
const ejsMate= require('ejs-mate');

app.set("views", path.join(__dirname,"views"));
app.set("view engine", "ejs");
app.use(methodOverride('_method'));
app.use(express.urlencoded({extended:true}));
app.use(express.static(path.join(__dirname, "/public")));
app.engine('ejs', ejsMate);

let port= 8080;

main()
.then(()=>{
    console.log("connection successful");
})
.catch(err => console.log(err));

async function main() {
  await mongoose.connect('mongodb://127.0.0.1:27017/Wanderlust');
}

app.get("/", (req, res)=>{
    res.send("hi! welcome to root page");
});

//index route
app.get("/listings", async(req, res)=>{
    const allListings= await Listing.find({});
    res.render("listings/index.ejs", {allListings});
});


//new route
app.get("/listings/new", async(req, res)=>{
    res.render("listings/new.ejs");
});


//show route
app.get("/listings/:id", async(req, res)=>{
    let{id}= req.params;
    let listing= await Listing.findById(id);
    res.render("listings/show.ejs", {listing});
});


//create route
app.post("/listings", async(req, res)=>{
   const newListing= new Listing(req.body.listing);
   await newListing.save();
   res.redirect("/listings");
});

//edit route
app.get("/listings/:id/edit", async(req, res)=>{
    let{id}= req.params;
    let listing= await Listing.findById(id);
    res.render("listings/edit.ejs", {listing});
});


//update route
app.put("/listings/:id", async(req, res)=>{
    let {id}= req.params;
    let listing= await Listing.findByIdAndUpdate(id, {...req.body.listing});
    res.redirect(`/listings/${id}`);
});

//Delete route
app.delete("/listings/:id", async(req, res)=>{
    let{id}= req.params;
    let deletedlisting= await Listing.findByIdAndDelete(id);
    console.log(deletedlisting);
    res.redirect("/listings")
})



// app.get("/testlisting", async(req, res)=>{
//     let samplelisting= new Listing({
//         title:"beach villa",
//         description: "by the beach",
//         price: 2200,
//         location: "goa",
//         country: "India",
//     });
//     await samplelisting.save();
//     console.log("sample was saved");
//     res.send("success");
// });

app.listen(port, ()=>{
    console.log(`listening to the port ${port}`);
})