const mongoose = require("mongoose");

const itemSchema = new mongoose.Schema({
  name: String,
  quantity: Number,
  price: Number,
  total: Number,
});

const invoiceSchema = new mongoose.Schema(
{
  invoiceNumber: {
    type: String,
    required: true,
    unique: true,
  },

  customerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Customer",
    required: true,
  },

  items: [itemSchema],

  subtotal: Number,

  tax: {
    type: Number,
    default: 0,
  },

  totalAmount: Number,

  status: {
    type: String,
    enum: ["paid", "pending"],
    default: "pending",
  },

},
{ timestamps: true }
);

module.exports = mongoose.model("Invoice", invoiceSchema);