const express = require("express");
const router = express.Router();

const {
  addTransaction,
  getLedger,
  deleteTransaction,
  getAllTransactions,
} = require("../controllers/transactionController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.use(authMiddleware);

router.post("/", roleMiddleware(["admin", "manager", "staff"]), addTransaction);

router.get(
  "/:customerId",
  roleMiddleware(["admin", "manager", "staff"]),
  getLedger,
);


router.get("/", roleMiddleware(["admin", "manager"]), getAllTransactions);

router.delete("/:id", roleMiddleware(["admin"]), deleteTransaction);

module.exports = router;
