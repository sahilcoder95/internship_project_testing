const express = require("express");
const router = express.Router();

const {
  createInvoice,
  getInvoices
} = require("../controllers/invoiceController");

const authMiddleware = require("../middleware/authMiddleware");

router.post("/", authMiddleware, createInvoice);
router.get("/", authMiddleware, getInvoices);

module.exports = router;    