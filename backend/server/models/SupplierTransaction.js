const mongoose = require("mongoose");

const supplierTransactionSchema = new mongoose.Schema(
  {
    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
    },

    amount: {
      type: String,       
      required: true,
    },

    type: {
      type: String,
      enum: ["credit", "debit"],
      required: true,
    },

    description: {
      type: String,
      required: true,
    },

    category: {
      type: String,
      default: "Other",
    },

   paymentMode: {
  type: String,
  enum: ["Cash", "UPI", "Bank", "Cheque", "Card"],
  default: "Cash",
},

    invoiceNo: {
      type: String,
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    isDeleted: {
  type: Boolean,
  default: false
},


    date: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model(
  "SupplierTransaction",
  supplierTransactionSchema
);
