  const mongoose = require("mongoose");

  const customerSchema = new mongoose.Schema(
    {
      userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },

      name: {
        type: String,
        required: true,
        trim: true,
        match: [/^[A-Za-z ]+$/, "Name must contain only letters"],
      },

      phone: {
        type: String,
        required: true,
        match: [/^[0-9]{10}$/, "Phone must be 10 digits"],
      },

      email: {
        type: String,
        required: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, "Invalid email format"],
      },

      address: {
        type: String,
        required: true,
        trim: true,
      },

      isActive: {
        type: Boolean,
        default: true,
      },
    },
    { timestamps: true }
  );

  module.exports = mongoose.model("Customer", customerSchema);
