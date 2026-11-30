const express = require("express");
const router = express.Router();

const Item = require("../models/Item");
const authMiddleware = require("../middleware/authMiddleware");

// API to report a lost or found item
router.post("/", authMiddleware, async (req, res) => {
    try {
        const {
            itemName,
            category,
            description,
            location,
            date,
            listingType,
            image
        } = req.body;

        // Check required fields
        if (
            !itemName ||
            !category ||
            !description ||
            !location ||
            !date ||
            !listingType
        ) {
            return res.status(400).json({
                message: "Please fill in all required fields"
            });
        }

        // Check listing type
        if (!["lost", "found"].includes(listingType)) {
            return res.status(400).json({
                message: "Listing type must be lost or found"
            });
        }

        // Create new item
        const newItem = new Item({
            itemName,
            category,
            description,
            location,
            date,
            listingType,
            image: image || "",
            reportedBy: req.user.userId
        });

        // Save item in MongoDB
        await newItem.save();

        res.status(201).json({
            message: "Item reported successfully",
            item: newItem
        });

    } catch (error) {
        res.status(500).json({
            message: "Item reporting failed",
            error: error.message
        });
    }
});
// API to view and search lost or found items
router.get("/", async (req, res) => {
    try {

        const { search, category, location, listingType } = req.query;

        // Create an empty filter
        let filter = {};

        // Search by item name or description
        if (search) {
            filter.$or = [
                { itemName: { $regex: search, $options: "i" } },
                { description: { $regex: search, $options: "i" } }
            ];
        }

        // Filter by category
        if (category) {
            filter.category = category;
        }

        // Filter by location
        if (location) {
            filter.location = { $regex: location, $options: "i" };
        }

        // Filter by lost or found
        if (listingType) {
            filter.listingType = listingType;
        }

        // Get matching items from MongoDB
        const items = await Item.find(filter)
            .populate("reportedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: items.length,
            items: items
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve items",
            error: error.message
        });
    }
});

module.exports = router;