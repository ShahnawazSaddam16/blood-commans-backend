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

        let expiry = expiryDate ? new Date(expiryDate) : null;
        if (!expiry) {
            expiry = new Date();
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

const GetInventory = async(req,res)=>{
    try{
        const inventory = await BloodInventory.find({ bloodbank: req.bloodbank.id });

        return res.status(200).json({ success: true, inventory });
    }catch(error){
        console.error("Failed to fetch inventory", error.message);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

const DeleteInventory = async(req,res)=>{
    try{
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid inventory id" });
        }

        const inventory = await BloodInventory.findOneAndDelete({ _id: id, bloodbank: req.bloodbank.id });

        if (!inventory) {
            return res.status(404).json({ success: false, message: "Inventory not found" });
        }

        return res.status(200).json({ success: true, message: "Inventory deleted" });
    }catch(error){
        console.error("Failed to delete inventory", error.message);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

module.exports = {CreateInventory, GetInventory, DeleteInventory};