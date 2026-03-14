const SupplierTransaction = require("../models/SupplierTransaction");
const generateInvoiceNumber = require("../utils/generateInvoiceNumber");

exports.addSupplierTransaction = async (req, res) => {
  try {
    const {
      supplierId,
      amount,
      type,
      description,
      category,
      paymentMode,
      date,
    } = req.body;

    if (!supplierId || !amount || !type || !description) {
      return res.status(400).json({
        success: false,
        message: "Missing required fields",
      });
    }

    if (isNaN(amount) || Number(amount) <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid amount",
      });
    }

    if (!["credit", "debit"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid transaction type",
      });
    }

    const invoiceNo = await generateInvoiceNumber("SUP");

    const transaction = await SupplierTransaction.create({
      supplierId,
      amount: Number(amount),
      type,
      description: description.trim(),
      category: category || "Other",
      paymentMode: paymentMode || "Cash",
      invoiceNo,
      userId: req.user?.userId,
      date: date || new Date(),
    });

    res.status(201).json({
      success: true,
      transaction,
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: "Supplier transaction failed",
    });
  }
};

exports.getSupplierLedger = async (req, res) => {
  try {
    const transactions = await SupplierTransaction.find({
      supplierId: req.params.supplierId,
      isDeleted: false
    }).sort({ date: -1 });

    res.json({
      success: true,
      transactions
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to load supplier ledger"
    });
  }
};


exports.getAllSupplierTransactions = async (req, res) => {
  try {
    const transactions = await SupplierTransaction.find({
      isDeleted: false
    });

    res.json({
      success: true,
      transactions
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to load transactions"
    });
  }
};

exports.deleteSupplierTransaction = async (req, res) => {
  try {
    const deleted = await SupplierTransaction.findByIdAndUpdate(
      req.params.id,
      { isDeleted: true },
      { new: true }
    );

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Transaction soft deleted",
    });

  } catch (error) {
    console.log(error);   
    res.status(500).json({
      success: false,
      message: "Delete failed",
    });
  }
};

