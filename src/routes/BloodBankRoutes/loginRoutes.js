const express = require("express");
const router = express.Router();
const limiter = require("../../utils/limiter");
const BloodBankMiddleware = require("../../middleware/BloodBankMiddleware");
const {Login, Me, Logout} = require("../../controllers/BloodBankController/login");

router.post("/login", limiter, Login);
router.post("/logout", BloodBankMiddleware, limiter, Logout);
router.get("/me", BloodBankMiddleware, limiter, Me);

module.exports = router;