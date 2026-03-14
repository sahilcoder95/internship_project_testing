const Counter = require("../models/Counter");

function getFinancialYear() {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth() + 1;

  if (month >= 4) {
    return `${year}-${year + 1}`;
  } else {
    return `${year - 1}-${year}`;
  }
}

async function generateInvoiceNumber(type) {

  const financialYear = getFinancialYear();

  const counter = await Counter.findOneAndUpdate(
    { type, financialYear },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return `${type}-${financialYear}-${counter.seq
    .toString()
    .padStart(4, "0")}`;
}

module.exports = generateInvoiceNumber;
