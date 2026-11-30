
const express = require("express");
const router = express.Router();

const Item = require("../models/Item");
const Claim = require("../models/Claim");
const authMiddleware = require("../middleware/authMiddleware");
const User = require("../models/User");
const adminMiddleware = require("../middleware/adminMiddleware");

// API to view the logged-in student's dashboard
router.get("/my", authMiddleware, async (req, res) => {
    try {

        const userId = req.user.userId;

        // Find items reported by this student
        const myItems = await Item.find({
            reportedBy: userId
        }).sort({ createdAt: -1 });

        // Find claims submitted by this student
        const myClaims = await Claim.find({
            claimedBy: userId
        })
            .populate("item")
            .sort({ createdAt: -1 });

        // Send dashboard information
        res.status(200).json({
            message: "Dashboard retrieved successfully",

            totalItemsReported: myItems.length,

            totalClaimsSubmitted: myClaims.length,

            myItems: myItems,

            myClaims: myClaims
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve dashboard",
            error: error.message
        });
    }
});
// API to view the admin dashboard
router.get("/admin", authMiddleware, adminMiddleware, async (req, res) => {
    try {

        // Count registered users
        const totalUsers = await User.countDocuments();

        // Count all reported items
        const totalItems = await Item.countDocuments();

        // Count active and claimed items
        const activeItems = await Item.countDocuments({
            status: "active"
        });

        const claimedItems = await Item.countDocuments({
            status: "claimed"
        });

        // Count all claims
        const totalClaims = await Claim.countDocuments();

        // Count claims by status
        const pendingClaims = await Claim.countDocuments({
            status: "pending"
        });

        const approvedClaims = await Claim.countDocuments({
            status: "approved"
        });

        const rejectedClaims = await Claim.countDocuments({
            status: "rejected"
        });

        // Send dashboard statistics
        res.status(200).json({
            message: "Admin dashboard retrieved successfully",

            totalUsers: totalUsers,
            totalItems: totalItems,
            activeItems: activeItems,
            claimedItems: claimedItems,
            totalClaims: totalClaims,
            pendingClaims: pendingClaims,
            approvedClaims: approvedClaims,
            rejectedClaims: rejectedClaims
        });

    } catch (error) {
        res.status(500).json({
            message: "Unable to retrieve admin dashboard",
            error: error.message
        });
    }
});

module.exports = router;
