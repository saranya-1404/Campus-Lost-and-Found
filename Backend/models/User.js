const mongoose = require("mongoose");

// Define the structure of a user
const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },

    email: {
        type: String,
        required: true,
        unique: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        default: "student"
    }
});

// Create User model
const User = mongoose.model("User", userSchema);

module.exports = User;