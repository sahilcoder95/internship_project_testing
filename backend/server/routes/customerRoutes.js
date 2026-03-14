const express = require("express");
const router = express.Router();

const {
  addCustomer,
  getCustomers,
  getSingleCustomer,
  updateCustomer,
  deleteCustomer
} = require("../controllers/customerController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.use(authMiddleware);

router.post("/", roleMiddleware(["admin","manager"]), addCustomer);
router.get("/", roleMiddleware(["admin","manager","staff"]), getCustomers);
router.put("/:id", roleMiddleware(["admin","manager"]), updateCustomer);
router.delete("/:id", roleMiddleware(["admin"]), deleteCustomer);

module.exports = router;