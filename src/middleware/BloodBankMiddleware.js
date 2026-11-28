const jwt = require("jsonwebtoken");

const BloodBankMiddleware = (req, res, next) => {
    try {
        const token = req.cookies["bloodbank-token"];

        if (!token) {
            return res.status(401).json({ success: false, message: "Not authorized, no token" });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.bloodbank = decoded;
        next();
    } catch (error) {
        return res.status(401).json({ success: false, message: "Not authorized, invalid token" });
    }
};

module.exports = BloodBankMiddleware;