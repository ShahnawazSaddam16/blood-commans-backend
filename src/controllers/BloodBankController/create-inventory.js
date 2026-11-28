const mongoose = require("mongoose");
const BloodInventory = require("../../models/blood-inventory");

const SHELF_LIFE_DAYS = {
  "Whole Blood": 35,
  RBC: 42,
  Platelets: 5,
  Plasma: 365,
};

const CreateInventory = async(req,res)=>{
    try{
        const { bloodType, component, units, expiryDate } = req.body;

        if (!bloodType || units === undefined) {
            return res.status(400).json({ success: false, message: "Blood type and units are required" });
        }

        if (Number(units) < 0 || Number.isNaN(Number(units))) {
            return res.status(400).json({ success: false, message: "Units must be a valid positive number" });
        }

        const selectedComponent = component || "Whole Blood";
        const collected = collectionDate ? new Date(collectionDate) : new Date();

        let expiry = expiryDate ? new Date(expiryDate) : null;
        if (!expiry) {
            expiry = new Date(collected);
            expiry.setDate(expiry.getDate() + (SHELF_LIFE_DAYS[selectedComponent] || 35));
        }

        const inventory = await BloodInventory.create({
            bloodbank: req.bloodbank.id,
            bloodType,
            component: selectedComponent,
            units: Number(units),
            expiryDate: expiry,
        });

        return res.status(201).json({ success: true, message: "Inventory added", inventory });
    }catch(error){
        if (error.name === "ValidationError") {
            return res.status(400).json({ success: false, message: error.message });
        }
        console.error("Failed to create inventory", error.message);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}


module.exports = {CreateInventory};