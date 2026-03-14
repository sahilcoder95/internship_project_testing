const mongoose = require("mongoose");
const Customer = require("../models/Customer");
const Transaction = require("../models/Transaction");

exports.getDashboardStats = async (req, res) => {
  try {

    const userId = new mongoose.Types.ObjectId(req.user.userId);

    const totalCustomers = await Customer.countDocuments({
      userId,
      isActive: true,
    });

    const [creditResult, debitResult] = await Promise.all([

      Transaction.aggregate([
        { $match: { userId, type: "credit" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ]),

      Transaction.aggregate([
        { $match: { userId, type: "debit" } },
        { $group: { _id: null, total: { $sum: "$amount" } } },
      ])

    ]);

    const totalCredit = creditResult[0]?.total || 0;
    const totalDebit = debitResult[0]?.total || 0;

    const netBalance = totalCredit - totalDebit;

    const recentTransactions = await Transaction.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      totalCustomers,
      totalCredit,
      totalDebit,
      netBalance,
      recentTransactions,
    });

  } catch (error) {

    console.error("Dashboard Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to load dashboard",
    });
  }
};
