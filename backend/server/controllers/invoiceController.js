const Invoice = require("../models/Invoice");
const Transaction = require("../models/Transaction");
const generateInvoiceNumber = require("../utils/generateInvoiceNumber");


// CREATE INVOICE
exports.createInvoice = async (req, res) => {
  try {

    const { customerId, items, tax } = req.body;

    if (!customerId) {
      return res.status(400).json({
        success: false,
        message: "Customer is required",
      });
    }

    if (!items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Invoice items required",
      });
    }

    let subtotal = 0;

    const formattedItems = items.map((item) => {

      const total = Number(item.quantity) * Number(item.price);

      subtotal += total;

      return {
        name: item.name,
        quantity: item.quantity,
        price: item.price,
        total,
      };
    });

    const totalAmount = subtotal + Number(tax || 0);

    const invoiceNumber = await generateInvoiceNumber("INV");

    // CREATE INVOICE
    const invoice = await Invoice.create({
      invoiceNumber,
      customerId,
      items: formattedItems,
      subtotal,
      tax,
      totalAmount,
    });

    // AUTO LEDGER ENTRY
    await Transaction.create({
      userId: req.user.id,
      customerId,
      amount: totalAmount,
      type: "credit",
      category: "Sales",
      paymentMode: "Invoice",
      invoiceNo: invoiceNumber,
      description: `Sales Invoice ${invoiceNumber}`,
      date: new Date(),
    });

    res.status(201).json({
      success: true,
      message: "Invoice created and ledger updated",
      invoice,
    });

  } catch (error) {

    console.error("CREATE INVOICE ERROR:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};



// GET ALL INVOICES
exports.getInvoices = async (req, res) => {
  try {

    const invoices = await Invoice.find()
      .populate("customerId", "name phone")
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      invoices,
    });

  } catch (error) {

    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch invoices",
    });
  }
};