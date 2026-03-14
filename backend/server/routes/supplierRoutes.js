const express = require("express");
const router = express.Router();
const {
  addSupplier,
  getSuppliers,
  getSingleSupplier,
  updateSupplier,
  deleteSupplier,
} = require("../controllers/supplierController");

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

router.use(authMiddleware);

router.post("/", roleMiddleware(["admin","manager"]), addSupplier);

router.get("/", roleMiddleware(["admin","manager","staff"]), getSuppliers);

router.get("/:id", roleMiddleware(["admin","manager","staff"]), getSingleSupplier);

router.put("/:id", roleMiddleware(["admin","manager"]), updateSupplier);

router.delete("/:id", roleMiddleware(["admin"]), deleteSupplier);
module.exports = router;
