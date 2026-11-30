const BloodRequests = require("../../models/blood-request");
const HospitalBloodRequests = require("../../models/hospital-blood-request");

const BLOOD_REQUEST_STATUSES = [
  "pending",
  "accepted",
  "blood_available",
  "in_transit",
  "done",
  "rejected",
  "cancelled",
];

const HOSPITAL_REQUEST_STATUSES = ["open", "fulfilled", "closed"];

const URGENCIES = ["critical", "urgent", "normal"];

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

const buildCounts = (keys, grouped) => {
  const counts = keys.reduce((acc, key) => {
    acc[key] = 0;
    return acc;
  }, {});

  grouped.forEach((item) => {
    if (item._id in counts) {
      counts[item._id] = item.count;
    }
  });

  return counts;
};

const AllStats = async (req, res) => {
  try {
    const [
      bloodByStatus,
      bloodByType,
      hospitalByStatus,
      hospitalByType,
      hospitalByUrgency,
    ] = await Promise.all([
      BloodRequests.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      BloodRequests.aggregate([
        { $group: { _id: "$bloodtype", count: { $sum: 1 } } },
      ]),
      HospitalBloodRequests.aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      HospitalBloodRequests.aggregate([
        { $group: { _id: "$bloodtype", count: { $sum: 1 } } },
      ]),
      HospitalBloodRequests.aggregate([
        { $group: { _id: "$urgency", count: { $sum: 1 } } },
      ]),
    ]);

    const bloodStatusCounts = buildCounts(BLOOD_REQUEST_STATUSES, bloodByStatus);
    const bloodTypeCounts = buildCounts(BLOOD_TYPES, bloodByType);
    const hospitalStatusCounts = buildCounts(
      HOSPITAL_REQUEST_STATUSES,
      hospitalByStatus,
    );
    const hospitalTypeCounts = buildCounts(BLOOD_TYPES, hospitalByType);
    const hospitalUrgencyCounts = buildCounts(URGENCIES, hospitalByUrgency);

    const bloodTotal = bloodByStatus.reduce((sum, g) => sum + g.count, 0);
    const hospitalTotal = hospitalByStatus.reduce((sum, g) => sum + g.count, 0);

    const bloodActive =
      bloodStatusCounts.accepted +
      bloodStatusCounts.blood_available +
      bloodStatusCounts.in_transit;

    const bloodCompletionRate = bloodTotal
      ? Math.round((bloodStatusCounts.done / bloodTotal) * 100)
      : 0;

    const hospitalFulfilmentRate = hospitalTotal
      ? Math.round((hospitalStatusCounts.fulfilled / hospitalTotal) * 100)
      : 0;

    return res.status(200).json({
      success: true,
      data: {
        bloodRequests: {
          total: bloodTotal,
          pending: bloodStatusCounts.pending,
          active: bloodActive,
          completed: bloodStatusCounts.done,
          declined: bloodStatusCounts.rejected,
          cancelled: bloodStatusCounts.cancelled,
          completionRate: bloodCompletionRate,
          byStatus: bloodStatusCounts,
          byBloodType: bloodTypeCounts,
        },
        hospitalRequests: {
          total: hospitalTotal,
          open: hospitalStatusCounts.open,
          fulfilled: hospitalStatusCounts.fulfilled,
          closed: hospitalStatusCounts.closed,
          fulfilmentRate: hospitalFulfilmentRate,
          byStatus: hospitalStatusCounts,
          byBloodType: hospitalTypeCounts,
          byUrgency: hospitalUrgencyCounts,
        },
        overall: {
          totalRequests: bloodTotal + hospitalTotal,
          totalCompleted: bloodStatusCounts.done + hospitalStatusCounts.fulfilled,
          totalDeclined: bloodStatusCounts.rejected,
          totalCancelled: bloodStatusCounts.cancelled,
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