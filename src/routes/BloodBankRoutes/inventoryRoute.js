const express = require("express");
const router = express.Router();
const limiter = require("../../utils/limiter");
const BloodBankMiddleware = require("../../middleware/BloodBankMiddleware");
const HospitalMiddleware = require("../../middleware/HospitalMiddleware");
const {CreateInventory, GetInventory, DeleteInventory, GetInventoryForHospitals, UpdateInventory} = require("../../controllers/BloodBankController/inventory");

const {AllStats} = require("../../controllers/BloodBankController/stats");

router.post("/create-inventory", limiter, BloodBankMiddleware, CreateInventory);
router.get("/get-inventory", limiter, BloodBankMiddleware, GetInventory);
router.delete("/delete-inventory/:id", limiter, BloodBankMiddleware, DeleteInventory);
router.get("/get-inventory-for-hospitals", limiter, HospitalMiddleware, GetInventoryForHospitals);
router.put("/update-inventory/:id", limiter, BloodBankMiddleware, UpdateInventory);

router.get("/stats", limiter, BloodBankMiddleware, AllStats);

module.exports = router;