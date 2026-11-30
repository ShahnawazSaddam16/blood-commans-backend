const BloodInventory = require("../../models/blood-inventory");

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const COMPONENTS = ["Whole Blood", "RBC", "Platelets", "Plasma"];

const buildUnits = (keys, grouped) => {
  const totals = keys.reduce((acc, key) => {
    acc[key] = 0;
    return acc;
  }, {});

  grouped.forEach((item) => {
    if (item._id in totals) {
      totals[item._id] = item.totalUnits;
    }
  });

  return totals;
};

const AllStats = async (req, res) => {
  try {
    const now = new Date();
    const soon = new Date();
    soon.setDate(soon.getDate() + 7);

    const activeMatch = { units: { $gt: 0 }, expiryDate: { $gt: now } };

    const [unitsByType, unitsByComponent, unitsByBloodBank, expiringSoon, expired] =
      await Promise.all([
        BloodInventory.aggregate([
          { $match: activeMatch },
          { $group: { _id: "$bloodType", totalUnits: { $sum: "$units" } } },
        ]),
        BloodInventory.aggregate([
          { $match: activeMatch },
          { $group: { _id: "$component", totalUnits: { $sum: "$units" } } },
        ]),
        BloodInventory.aggregate([
          { $match: activeMatch },
          {
            $group: {
              _id: "$bloodbank",
              bloodbankname: { $first: "$bloodbankname" },
              totalUnits: { $sum: "$units" },
              records: { $sum: 1 },
            },
          },
          { $sort: { totalUnits: -1 } },
        ]),
        BloodInventory.aggregate([
          {
            $match: {
              units: { $gt: 0 },
              expiryDate: { $gt: now, $lte: soon },
            },
          },
          { $group: { _id: null, totalUnits: { $sum: "$units" } } },
        ]),
        BloodInventory.aggregate([
          { $match: { units: { $gt: 0 }, expiryDate: { $lte: now } } },
          { $group: { _id: null, totalUnits: { $sum: "$units" } } },
        ]),
      ]);

    const bloodTypeUnits = buildUnits(BLOOD_TYPES, unitsByType);
    const componentUnits = buildUnits(COMPONENTS, unitsByComponent);

    const totalUnits = Object.values(bloodTypeUnits).reduce(
      (sum, value) => sum + value,
      0,
    );

    const bloodBanks = unitsByBloodBank.map((item) => ({
      bloodbank: item._id,
      bloodbankname: item.bloodbankname,
      totalUnits: item.totalUnits,
      records: item.records,
    }));

    return res.status(200).json({
      success: true,
      data: {
        inventory: {
          totalUnits,
          totalBloodBanks: bloodBanks.length,
          expiringSoonUnits: expiringSoon[0] ? expiringSoon[0].totalUnits : 0,
          expiredUnits: expired[0] ? expired[0].totalUnits : 0,
          byBloodType: bloodTypeUnits,
          byComponent: componentUnits,
          byBloodBank: bloodBanks,
        },
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ success: false, message: "Server error", error: error.message });
  }
};

module.exports = { AllStats };