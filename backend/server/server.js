const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
require("dotenv").config();

const connectDB = require("./config/db");

const authRoutes = require("./routes/authRoutes");
const customerRoutes = require("./routes/customerRoutes");
const transactionRoutes = require("./routes/transactionRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const reportRoutes = require("./routes/reportRoutes");
const supplierRoutes = require("./routes/supplierRoutes");
const supplierTransactionRoutes = require("./routes/supplierTransactionRoutes");
const invoiceRoutes = require("./routes/invoiceRoutes");

const app = express();  

// middleware
app.use(express.json());
app.use(cookieParser());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);


connectDB();


app.use("/api/auth", authRoutes);
app.use("/api/customer", customerRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/supplier", supplierRoutes);
app.use("/api/supplier-transactions", supplierTransactionRoutes);
app.use("/api/invoices", invoiceRoutes); 

app.listen(5000, () => {
  console.log("Server running on port 5000");
});