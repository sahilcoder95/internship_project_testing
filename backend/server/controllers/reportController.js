const mongoose = require("mongoose");
const Transaction = require("../models/Transaction");

exports.getReports = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.userId);

    const transactions = await Transaction.find({ userId });

    let totalCredit = 0;
    let totalDebit = 0;
    const monthlyMap = {};

    transactions.forEach((tx) => {
      const month = new Date(tx.date).toLocaleString("default", {
        month: "short",
      });

      if (!monthlyMap[month]) {
        monthlyMap[month] = { credit: 0, debit: 0 };
      }

      if (tx.type === "credit") {
        totalCredit += tx.amount;
        monthlyMap[month].credit += tx.amount;
      } else {
        totalDebit += tx.amount;
        monthlyMap[month].debit += tx.amount;
      }
    });

    const monthlyData = Object.keys(monthlyMap).map((month) => ({
      name: month,
      credit: monthlyMap[month].credit,
      debit: monthlyMap[month].debit,
    }));

    res.status(200).json({
      success: true,
      totalCredit,
      totalDebit,
      monthlyData,
    });

  } catch (error) {
    console.error("Report Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to load reports",
    });
  }
};
