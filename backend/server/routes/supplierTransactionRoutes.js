const express = require("express");
const router = express.Router();
const {
  addSupplierTransaction,
  getSupplierLedger,
  deleteSupplierTransaction,
  getAllSupplierTransactions,
} = require("../controllers/supplierTransactionController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.use(authMiddleware);
router.post(
  "/",
  roleMiddleware("admin", "manager", "staff"),
  addSupplierTransaction,
);

router.get(
  "/:supplierId",
  roleMiddleware("admin", "manager", "staff"),
  getSupplierLedger,
);

router.get("/", roleMiddleware("admin", "manager"), getAllSupplierTransactions);

router.delete("/:id", roleMiddleware("admin"), deleteSupplierTransaction);

module.exports = router;
