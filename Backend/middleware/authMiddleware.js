const jwt = require("jsonwebtoken");

// Check whether the user is logged in
const authMiddleware = (req, res, next) => {
    try {
        // Get token from request headers
        const token = req.headers.authorization;

        if (!token) {
            return res.status(401).json({
                message: "Access denied. Please login."
            });
        }

        // Verify the token
        const decoded = jwt.verify(
            token.replace("Bearer ", ""),
            process.env.JWT_SECRET
        );

        // Store user information in request
        req.user = decoded;

        // Allow the request to continue
        next();

    } catch (error) {
        res.status(401).json({
            message: "Invalid or expired token"
        });
    }
};

module.exports = authMiddleware;