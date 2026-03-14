const Supplier = require("../models/Supplier");

exports.addSupplier = async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;

    if (!name || !phone || !email || !address) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!/^\d{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Phone must be exactly 10 digits",
      });
    }

    const supplier = await Supplier.create({
      name,
      phone,
      email,
      address,
      userId: req.user.id, 
    });

    res.status(201).json({
      success: true,
      supplier,
    });

  } catch (err) {
    console.log("ADD SUPPLIER ERROR:", err.message);
    res.status(400).json({
      success: false,
      message: err.message,
    });
  }
};
exports.getSuppliers = async (req, res) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 5;
    const search = req.query.search || "";

    const skip = (page - 1) * limit;

    const query = {
      userId: req.user.id,
      name: { $regex: search, $options: "i" },
    };

    const total = await Supplier.countDocuments(query);

    const suppliers = await Supplier.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    res.status(200).json({
      success: true,
      suppliers,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      msg: "Failed to fetch suppliers",
    });
  }
};

exports.getSingleSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!supplier) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found",
      });
    }

    res.json({
      success: true,
      supplier,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to load supplier",
    });
  }
};

exports.updateSupplier = async (req, res) => {
  try {
    const supplier = await Supplier.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
      },
      req.body,
      { new: true },
    );

    res.json({
      success: true,
      supplier,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to update supplier",
    });
  }
};

exports.deleteSupplier = async (req, res) => {
  try {
    await Supplier.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
      },
      { isActive: false },
    );

    res.json({
      success: true,
      message: "Supplier removed",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Failed to delete supplier",
    });
  }
};
