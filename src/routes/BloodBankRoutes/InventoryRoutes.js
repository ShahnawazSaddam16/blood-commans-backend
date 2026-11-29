const express = require("express");
const router = express.Router();
const limiter = require("../../utils/limiter");
const BloodBankMiddleware = require("../../middleware/BloodBankMiddleware");
const {CreateInventory, GetInventory, DeleteInventory} = require("../../controllers/BloodBankController/inventory");

router.post("/create-inventory", limiter, BloodBankMiddleware, CreateInventory);
router.get("/get-inventory", limiter, BloodBankMiddleware, GetInventory);
router.delete("/delete-inventory/:id", limiter, BloodBankMiddleware, DeleteInventory);

module.exports = router;