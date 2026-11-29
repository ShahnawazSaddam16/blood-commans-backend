const mongoose = require("mongoose");

const bloodInventorySchema = new mongoose.Schema(
  {
    bloodbank: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BloodBankLogin",
      required: true,
      index: true,
    },
    bloodbankname: {
      type:String,
      required: true
    },
    bloodType: {
      type: String,
      required: true,
      enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    },
    component: {
      type: String,
      required: true,
      enum: ["Whole Blood", "RBC", "Platelets", "Plasma"],
      default: "Whole Blood",
    },
    units: {
      type: Number,
      required: true,
      min: 0,
    },
    expiryDate: {
      type: Date,
      required: true,
    },
    status: {
      type: String,
      enum: ["available", "reserved", "expired"],
      default: "available",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("BloodInventory", bloodInventorySchema);