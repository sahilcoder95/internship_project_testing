const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    businessName: {
      type: String,
      required: true,
        default: ""

    },
    email: {
      type: String,
      required: true,
      unique: true,
    },

    password: {
      type: String,
      required: true,
    },
    role: {
  type: String,
  enum: ["admin", "manager", "staff", "user"],
  default: "staff",
},
  },  
  { timestamps: true },
);

module.exports = mongoose.model("user", userSchema);
