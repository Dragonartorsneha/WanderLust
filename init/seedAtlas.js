const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);


require("dotenv").config();
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const User = require("../models/user.js");

async function run() {
    try {
        await mongoose.connect(process.env.ATLASDB_URL);
        console.log("connection successful");

        const user = await User.findOne();
        if (!user) {
            console.log("No user found. Please sign up on your live site first.");
            return;
        }

        await Listing.deleteMany({});

        const data = initData.data.map((obj) => ({
            ...obj,
            owner: user._id,
            geometry: { type: "Point", coordinates: [77.2090, 28.6139] },
        }));

        await Listing.insertMany(data);
        console.log("data was initialized");
    } catch (err) {
        console.log(err);
    } finally {
        await mongoose.connection.close();
    }
}

run();