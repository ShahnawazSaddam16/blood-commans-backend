const mongoose = require("mongoose");
const BloodInventory = require("../../models/blood-inventory");

const SHELF_LIFE_DAYS = {
  "Whole Blood": 35,
  RBC: 42,
  Platelets: 5,
  Plasma: 365,
};

const DeleteExpiredInventory = async () => {
    await BloodInventory.deleteMany({ expiryDate: { $lte: new Date() } });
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
            bloodbankname: req.bloodbank.bloodbankname,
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
        await DeleteExpiredInventory();

        const inventory = await BloodInventory.find({ bloodbank: req.bloodbank.id });

        return res.status(200).json({ success: true, inventory });
    }catch(error){
        console.error("Failed to fetch inventory", error.message);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

const UpdateInventory = async(req,res)=>{
    try{
        const { id } = req.params;
        const { bloodType, component, units, operation, expiryDate } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ success: false, message: "Invalid inventory id" });
        }

        const inventory = await BloodInventory.findOne({ _id: id, bloodbank: req.bloodbank.id });

        if (!inventory) {
            return res.status(404).json({ success: false, message: "Inventory not found" });
        }

        if (units !== undefined) {
            const amount = Number(units);

            if (Number.isNaN(amount) || amount < 0) {
                return res.status(400).json({ success: false, message: "Units must be a valid positive number" });
            }

            const mode = operation || "set";

            if (mode === "add") {
                inventory.units += amount;
            } else if (mode === "subtract") {
                if (amount > inventory.units) {
                    return res.status(400).json({ success: false, message: "Not enough units available to subtract" });
                }
                inventory.units -= amount;
            } else if (mode === "set") {
                inventory.units = amount;
            } else {
                return res.status(400).json({ success: false, message: "Operation must be add, subtract or set" });
            }
        }

        if (bloodType) {
            inventory.bloodType = bloodType;
        }

        if (component) {
            inventory.component = component;
        }

        if (expiryDate) {
            const expiry = new Date(expiryDate);

            if (Number.isNaN(expiry.getTime())) {
                return res.status(400).json({ success: false, message: "Invalid expiry date" });
            }

            inventory.expiryDate = expiry;
        }

        await inventory.save();

        return res.status(200).json({ success: true, message: "Inventory updated", inventory });
    }catch(error){
        if (error.name === "ValidationError") {
            return res.status(400).json({ success: false, message: error.message });
        }
        console.error("Failed to update inventory", error.message);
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

const GetInventoryForHospitals = async(req,res)=>{
    try{
        await DeleteExpiredInventory();

        const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

        const inventory = await BloodInventory.find().sort({ createdAt: -1 });

        const grouped = await BloodInventory.aggregate([
            { $match: { units: { $gt: 0 }, expiryDate: { $gt: new Date() } } },
            { $group: { _id: "$bloodType", totalUnits: { $sum: "$units" } } },
        ]);

        const totals = BLOOD_TYPES.reduce((acc, type) => {
            acc[type] = 0;
            return acc;
        }, {});

        grouped.forEach((item) => {
            if (item._id in totals) {
                totals[item._id] = item.totalUnits;
            }
        });

        const overallUnits = Object.values(totals).reduce((sum, value) => sum + value, 0);

        return res.status(200).json({ success: true, inventory, totals, overallUnits });
    }catch(error){
        console.error("Failed to fetch inventory for hospitals", error.message);
        return res.status(500).json({ success: false, message: "Server error" });
    }
}

module.exports = {CreateInventory, GetInventory, UpdateInventory, DeleteInventory, GetInventoryForHospitals};