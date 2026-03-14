const Customer = require("../models/Customer");

exports.addCustomer = async (req, res) => {
  try {
    const { name, phone, email, address } = req.body;

    if (!name || !phone || !email || !address) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    if (!req.user || !req.user.id) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const customer = new Customer({
      name,
      phone,
      email,
      address,
      userId: req.user.id, 
    });

    await customer.save();

    res.status(201).json({
      success: true,
      message: "Customer added successfully",
      customer,
    });

  } catch (error) {
    console.error("Add Customer Error:", error);

    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


exports.getCustomers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;

    const skip = (page - 1) * limit;

    const customers = await Customer.find({
      userId: req.user.id,
      isActive: { $ne: false }   
    })
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const totalCustomers = await Customer.countDocuments({
      userId: req.user.id,
      isActive: { $ne: false }
    });

    res.status(200).json({
      success: true,
      customers,
      totalCustomers,
      currentPage: page,
      totalPages: Math.ceil(totalCustomers / limit),
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Server Error",
    });
  }
};
exports.getSingleCustomer = async (req, res) => {
  try {
    const customer = await Customer.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });
    res.status(200).json({
      success: true,
      customer,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      msg: "Customer is not found ",
    });
  }
};

exports.updateCustomer = async (req, res) => {
  try {
    const updated = await Customer.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true },
    );
    res.status(200).json({
      success: true,
      msg: "Customer updated",
      customer: updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      msg: " Customer not updated",
    });
  }
};


exports.deleteCustomer =  async (req,res)=>{
    try{
      await Customer.findOneAndUpdate(
        {_id:req.params.id,
            userId :  req.user.id
        },
        {isActive:false}
      )
      res.status(200).json({
        success:true,
        msg:"Customer deleted"
      })
    }catch(error){
      res.status(500).json({
        success:false,
        msg:"Customer is not deleted"
      })
    }
}