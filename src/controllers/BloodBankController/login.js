const BloodBankLogin = require("../../models/bloodbank-login");
const jwt = require("jsonwebtoken");

const Login = async(req,res)=>{
    try {
        const { bloodbankId, password } = req.body;

        if (!bloodbankId || !password) {
            return res.status(400).json({ success: false, message: "Blood bank ID and password are required" });
        }

        const bloodbank = await BloodBankLogin.findOne({ bloodbankId });

        if (!bloodbank || bloodbank.password !== password) {
            return res.status(401).json({ success: false, message: "Invalid blood bank ID or password" });
        }

        const token = jwt.sign(
            { id: bloodbank._id, bloodbankId: bloodbank.bloodbankId, bloodbankname: bloodbank.bloodbankname },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        res.cookie("bloodbank-token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        return res.status(200).json({
            success: true,
            message: "Login successful",
            bloodbank: {
                id: bloodbank._id,
                bloodbankId: bloodbank.bloodbankId,
                bloodbankname: bloodbank.bloodbankname,
            },
        });
    } catch (error) {
        console.error("Blood bank login failed", error.message);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

const Me = async(req,res)=>{
    try {
        const bloodbank = await BloodBankLogin.findById(req.bloodbank.id).select("-password");

        if (!bloodbank) {
            return res.status(404).json({ success: false, message: "Blood bank not found" });
        }

        return res.status(200).json({
            success: true,
            bloodbank: {
                id: bloodbank._id,
                bloodbankname: bloodbank.bloodbankname,
            },
        });
    } catch (error) {
        console.error("Blood bank me failed", error.message);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

const Logout = async(req,res)=>{
    try {
        res.clearCookie("bloodbank-token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        });

        return res.status(200).json({ success: true, message: "Logout successful" });
    } catch (error) {
        console.error("Blood bank logout failed", error.message);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

module.exports = { Login, Me, Logout };