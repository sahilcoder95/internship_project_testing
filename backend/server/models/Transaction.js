const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
{
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true,
  },

  type: {
    type: String,
    enum: ["credit", "debit"],
    required: true,
  },

  category: {
    type: String,
    enum: ["Sales", "Purchase", "Expense", "Loan", "Salary", "Other"],
    default: "Other",
  },

  paymentMode: {
    type: String,
    enum: ["Cash", "UPI", "Bank", "Cheque", "Card", "Invoice"],
    default: "Cash",
  },

invoiceNo: {
  type: String,
  default: null
},

  amount: {
    type: Number,
    required: true,
  },

  description: {
    type: String,
    trim: true,
  },

  date: {
    type: Date,
    default: Date.now,
  },

},
{ timestamps: true }
);

module.exports = mongoose.model("Transaction", transactionSchema);