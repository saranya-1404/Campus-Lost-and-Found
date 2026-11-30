
const express = require("express");
const router = express.Router();

const Claim = require("../models/Claim");
const Item = require("../models/Item");
const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// API to submit a claim
router.post("/", authMiddleware, async (req, res) => {
    try {

        const { itemId, claimDescription } = req.body;

        // Check required fields
        if (!itemId || !claimDescription) {
            return res.status(400).json({
                message: "Please provide item ID and claim description"
            });
        }

        // Check whether item exists
        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        // Only found items can be claimed
        if (item.listingType !== "found") {
            return res.status(400).json({
                message: "Only found items can be claimed"
            });
        }

        // Prevent claiming your own reported item
        if (item.reportedBy.toString() === req.user.userId) {
            return res.status(403).json({
                message: "You cannot claim your own reported item"
            });
        }

        // Prevent duplicate claims by the same student
        const existingClaim = await Claim.findOne({
            item: itemId,
            claimedBy: req.user.userId
        });

        if (existingClaim) {
            return res.status(409).json({
                message: "You have already submitted a claim for this item"
            });
        }

        // Create a new claim
        const newClaim = new Claim({
            item: itemId,
            claimedBy: req.user.userId,
            claimDescription
        });

        await newClaim.save();

        res.status(201).json({
            message: "Claim submitted successfully",
            claim: newClaim
        });

    } catch (error) {
        res.status(500).json({
            message: "Claim submission failed",
            error: error.message
        });
    }
});

// Admin API to view all submitted claims
router.get("/", authMiddleware, adminMiddleware, async (req, res) => {
    try {

        const claims = await Claim.find()
            .populate("item")
            .populate("claimedBy", "name email")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: claims.length,
            claims: claims
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve claims",
            error: error.message
        });
    }
});

const mongoose = require("mongoose");

// Admin API to approve or reject a claim
router.put("/:claimId", authMiddleware, adminMiddleware, async (req, res) => {
    try {

        const { status } = req.body;
        const { claimId } = req.params;

        // Validate status
        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Status must be approved or rejected"
            });
        }

        // Validate claim ID
        if (!mongoose.Types.ObjectId.isValid(claimId)) {
            return res.status(400).json({
                message: "Invalid claim ID"
            });
        }

        // Find the claim
        const claim = await Claim.findById(claimId);

        if (!claim) {
            return res.status(404).json({
                message: "Claim not found"
            });
        }

        // Prevent changing an already reviewed claim
        if (claim.status !== "pending") {
            return res.status(400).json({
                message: "This claim has already been reviewed"
            });
        }

        // Update claim status
        claim.status = status;
        await claim.save();

        // If approved, mark item as claimed
        if (status === "approved") {
            await Item.findByIdAndUpdate(claim.item, {
                status: "claimed"
            });
        }

        res.status(200).json({
            message: "Claim " + status + " successfully",
            claim: claim
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to update claim",
            error: error.message
        });
    }
});



module.exports = router;
