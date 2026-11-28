const express = require("express");
const router = express.Router();
const limiter = require("../../utils/limiter");
const BloodBankMiddleware = require("../../middleware/BloodBankMiddleware");
const {CreateInventory} = require("../../controllers/BloodBankController/create-inventory");

router.post("/create-inventory", limiter, BloodBankMiddleware, CreateInventory);

module.exports = router;