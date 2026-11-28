const Listing =require("../models/listing.js");
const mbxgeocoding = require('@mapbox/mapbox-sdk/services/geocoding');
const mapToken = process.env.MAP_TOKEN;
const geocodingClient = mbxgeocoding({ accessToken: mapToken });
const CATEGORIES = ["trending","rooms","iconic-cities","castles","amazing-pools","camping","farms","arctic","domes","boats"];
module.exports.index = async (req, res) => {
   const q = typeof req.query.q === "string" ? req.query.q.trim() : "";
    const category = CATEGORIES.includes(req.query.category) ? req.query.category : "";
    let filter = {};

    if (q) {
        const safe = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const regex = new RegExp(safe, "i");
        filter.$or = [{ title: regex }, { location: regex }, { country: regex }];
    }
    if (category) filter.category = category;

    const alllisting = await Listing.find(filter);
    res.render("listings/index.ejs", { alllisting, q, category });

};

module.exports.renderNewForm = (req,res) =>{
    res.render("listings/new");
};

module.exports.showListing= async (req,res) =>{
    let {id} = req.params;
    const listing = await Listing.findById(id)
    .populate({ 
        path: "reviews",
        populate:{
            path:"author"
        }, })
    .populate("owner");
      
    if(!listing){
         req.flash("error","Listing you requested for doesnt exist!");
        return res.redirect("/listings")
    }
    res.render("listings/show.ejs", {listing});
};

module.exports.newListings =async(req,res,next)=>{
    let response = await geocodingClient.forwardGeocode({
  query: req.body.listing.location,
  limit: 1
})
  .send();
    

    let filename = req.file.filename;
    let url = req.file.path;
    const newListing = new Listing(req.body.listing);
    newListing.owner = req.user._id;
    newListing.image={url, filename}

    newListing.geometry = response.body.features[0].geometry;

    let savedListing = await newListing.save();
    console.log(savedListing);
    
    req.flash("success","New Listing Created!");
    res.redirect("/listings");
};

module.exports.editListing = async (req,res)=>{
     let {id} = req.params;
     const listing = await Listing.findById(id);
      if(!listing){
         req.flash("error","Listing you requested for doesnt exist!");
        res.redirect("/listings")
    }
    let originalimageurl = listing.image.url;
     originalimageurl=originalimageurl.replace("/upload","/upload/w_250");

     res.render("listings/edit",{listing, originalimageurl});
};

module.exports.updateListing = async (req, res) => {
     let { id } = req.params;    
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });
    if (typeof req.file !== "undefined"){
    let filename = req.file.filename;
    let url = req.file.path;
    listing.image={url, filename };
    await listing.save(); 
    }
    req.flash("success","Listing Updated!");
     res.redirect(`/listings/${id}`);
}

module.exports.deleteListing =async (req, res) => {
  let { id } = req.params;
  let deletedListing = await Listing.findByIdAndDelete(id);
  console.log(deletedListing);
   req.flash("success","Listing Deleted!");
  res.redirect("/listings");
};