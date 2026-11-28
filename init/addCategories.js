const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

require("dotenv").config();
const mongoose = require("mongoose");
const Listing = require("../models/listing.js");

const rules = [
  ["castles", ["castle"]],
  ["arctic", ["ski", "chalet"]],
  ["boats", ["island", "canal"]],
  ["farms", ["tuscany", "cotswolds", "farm"]],
  ["amazing-pools", ["villa", "maldives", "resort"]],
  ["domes", ["eco", "desert", "oasis"]],
  ["camping", ["cabin", "treehouse", "lodge", "safari"]],
  ["iconic-cities", ["downtown", "penthouse", "loft", "apartment", "brownstone", "tokyo", "boston", "miami"]],
  ["rooms", ["cottage", "bungalow", "beach"]],
];

(async () => {
    try {
        await mongoose.connect(process.env.ATLASDB_URL);
        const listings = await Listing.find({ category: { $exists: false } });
        for (let l of listings) {
            const t = l.title.toLowerCase();
            const match = rules.find(([, words]) => words.some((w) => t.includes(w)));
            await Listing.updateOne({ _id: l._id }, { $set: { category: match ? match[0] : "trending" } });
        }
        console.log(`Updated ${listings.length} listings`);
    } catch (err) {
        console.log(err);
    } finally {
        await mongoose.connection.close();
    }
})();