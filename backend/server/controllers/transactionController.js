const mongoose = require("mongoose");
const Customer = require("../models/Customer");
const Transaction = require("../models/Transaction");
const Invoice = require("../models/Invoice");


// ADD TRANSACTION
exports.addTransaction = async (req, res) => {
  try {

    const {
      customerId,
      type,
      amount,
      description,
      paymentMode,
      category,
      invoiceNo
    } = req.body;

    if (!customerId || !type || !amount) {
      return res.status(400).json({
        success: false,
        msg: "Please provide required fields",
      });
    }

    const transaction = new Transaction({
      customerId,
      type,
      amount,
      description,
      category: category || "Other",
      paymentMode,
      invoiceNo: invoiceNo || null,
      userId: req.user?.id,
      date: new Date()
    });

    await transaction.save();

    if (invoiceNo && type === "debit") {

  const invoice = await Invoice.findOne({ invoiceNumber: invoiceNo });

  if (invoice) {

    const payments = await Transaction.aggregate([
      { $match: { invoiceNo: invoiceNo, type: "debit" } },
      { $group: { _id: null, totalPaid: { $sum: "$amount" } } }
    ]);

    const totalPaid = payments.length ? payments[0].totalPaid : 0;

    if (totalPaid >= invoice.totalAmount) {
      invoice.status = "paid";
    } else {
      invoice.status = "pending";
    }

    await invoice.save();
  }
}

    res.status(201).json({
      success: true,
      msg: "Transaction added",
      transaction
    });

  } catch (error) {

    console.error("ADD TRANSACTION ERROR:", error);

    res.status(500).json({
      success: false,
      msg: error.message
    });

  }
};



// GET CUSTOMER LEDGER
exports.getLedger = async (req, res) => {
  try {

    const { customerId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(customerId)) {
      return res.status(400).json({
        success: false,
        msg: "Invalid customer ID",
      });
    }

    const transactions = await Transaction.find({
      userId: req.user.id,
      customerId
    }).sort({ date: -1 });

    res.status(200).json({
      success: true,
      transactions,
    });

  } catch (error) {
    console.error("Get Ledger Error:", error);

    res.status(500).json({
      success: false,
      msg: "Failed to fetch ledger",
    });
  }
};



// DELETE TRANSACTION
exports.deleteTransaction = async (req, res) => {
  try {

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        msg: "Invalid transaction ID",
      });
    }

    const transaction = await Transaction.findOneAndDelete({
      _id: id,
      userId: req.user.id
    });

    if (!transaction) {
      return res.status(404).json({
        success: false,
        msg: "Transaction not found or unauthorized",
      });
    }

    res.status(200).json({
      success: true,
      msg: "Transaction deleted successfully",
    });

  } catch (error) {
    console.error("Delete Transaction Error:", error);

    res.status(500).json({
      success: false,
      msg: "Delete failed",
    });
  }
};



// GET ALL TRANSACTIONS (REPORTS / DASHBOARD)
exports.getAllTransactions = async (req, res) => {
  try {

    const transactions = await Transaction.find({
      userId: req.user.id
    }).sort({ date: 1 });

    res.status(200).json({
      success: true,
      transactions,
    });

  } catch (err) {

    res.status(500).json({
      success: false,
      message: "Failed to load transactions",
    });

  }
};