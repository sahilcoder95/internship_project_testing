import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMockBackend } from "@/app/context/MockBackendContext";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import api from "@/lib/api";

import {
  ArrowLeft,
  Download,
  Trash2,
  Phone,
  ArrowUpRight,
  ArrowDownLeft,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

import { format } from "date-fns";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "sonner";

export default function SupplierLedgerDetail() {
  const { supplierId } = useParams();
  const navigate = useNavigate();

const { suppliers, addSupplierTransaction, deleteSupplierTransaction, user } =
  useMockBackend();

const supplier = suppliers.find((s) => s._id === supplierId);
  const [ledgerTransactions, setLedgerTransactions] = useState([]);
  const [isTxDialogOpen, setIsTxDialogOpen] = useState(false);
  const [txType, setTxType] = useState("credit");
  const [txAmount, setTxAmount] = useState("");
  const [txDesc, setTxDesc] = useState("");
  const [errors, setErrors] = useState({});
  const [amountOverflow, setAmountOverflow] = useState(false);

  const [touched, setTouched] = useState({
    amount: false,
    desc: false,
  });

  const [isFormValid, setIsFormValid] = useState(false);

  const [txCategory, setTxCategory] = useState("Other");
  const [txPaymentMode, setTxPaymentMode] = useState("Cash");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [showFilter, setShowFilter] = useState(false);

  useEffect(() => {
    const fetchLedger = async () => {
      try {
const res = await api.get(`/supplier-transactions/${supplierId}`);
        setLedgerTransactions(res.data.transactions);
      } catch {
        toast.error("Failed to load transactions");
      }
    };

    if (supplierId) fetchLedger();
  }, [supplierId]);
  useEffect(() => {
    const newErrors = {};

    if (touched.amount) {
      if (!txAmount) {
        newErrors.amount = "Amount is required";
      } else if (amountOverflow) {
        newErrors.amount = "Maximum 10 digits allowed";
      } else if (Number(txAmount) <= 0) {
        newErrors.amount = "Amount must be greater than 0";
      }
    }

    if (touched.desc) {
      if (!txDesc.trim()) {
        newErrors.desc = "Description required";
      } else if (!/[A-Za-z]/.test(txDesc)) {
        newErrors.desc = "Description must contain letters";
      }
    }

    setErrors(newErrors);
    const validAmount =
      txAmount !== "" && txAmount.length <= 10 && Number(txAmount) > 0;

    const validDesc = txDesc.trim() && /[A-Za-z]/.test(txDesc);

    setIsFormValid(Boolean(validAmount && validDesc));
  }, [txAmount, txDesc, touched, amountOverflow]);

  if (!supplier) {
    return (
      <div className="flex flex-col items-center justify-center h-full space-y-4">
        <p className="text-gray-500">Supplier not found.</p>
        <Button onClick={() => navigate("/suppliers")}>Go Back</Button>
      </div>
    );
  }

  const resetTransactionForm = () => {
    setTxAmount("");
    setTxDesc("");
    setTxCategory("Other");
    setTxPaymentMode("Cash");

    setErrors({});
    setTouched({ amount: false, desc: false });
    setIsFormValid(false);
  };

  const filteredTransactions = ledgerTransactions.filter((t) => {
    const txDate = new Date(t.date);
    const from = fromDate ? new Date(fromDate) : null;
    const to = toDate ? new Date(toDate) : null;

    if (from) from.setHours(0, 0, 0, 0);
    if (to) to.setHours(23, 59, 59, 999);

    if (from && txDate < from) return false;
    if (to && txDate > to) return false;

    return true;
  });

  const sorted = [...filteredTransactions].sort(
    (a, b) => new Date(b.date) - new Date(a.date),
  );

  let runningBalance = 0;

  const displayTransactions = sorted
    .filter((t) => t && t.type)
    .map((t) => {
      if (t.type === "credit") runningBalance += Number(t.amount);
      else runningBalance -= Number(t.amount);

      return { ...t, balance: runningBalance };
    });

const handleAddTransaction = async () => {
  try {
    await addSupplierTransaction({
      supplierId,
      amount: Number(txAmount),
      type: txType,
      description: txDesc,
      category: txCategory,
      paymentMode: txPaymentMode,
      date: new Date().toISOString(),
    });

    const response = await api.get(
      `/supplier-transactions/${supplierId}`
    );

    setLedgerTransactions(response.data.transactions);

    resetTransactionForm();
    setIsTxDialogOpen(false);

    toast.success("Transaction added");
  } catch {
    toast.error("Failed to add transaction");
  }
};

 const handleDelete = async (id) => {
  await deleteSupplierTransaction(id);
  setLedgerTransactions((prev) =>
    prev.filter((t) => t._id !== id)
  );
};

  const generatePDF = () => {
    const doc = new jsPDF("p", "mm", "a4");
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    doc.setLineWidth(0.8);
    doc.rect(5, 5, pageWidth - 10, pageHeight - 10);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.text(user?.businessName || "My Business", 14, 18);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("SUPPLIER LEDGER STATEMENT", pageWidth - 14, 18, {
      align: "right",
    });

    doc.text("SUPPLIER Details", 14, 30);
    doc.rect(14, 33, pageWidth - 28, 18);
    doc.text(`Name: ${supplier.name}`, 18, 40);
    doc.text(`Phone: ${supplier.phone}`, 18, 46);

    const columns = [
      "Date",
      "Description",
      "Category",
      "Mode",
      "Credit",
      "Debit",
      "Balance",
    ];

    const rows = displayTransactions.map((t) => [
      format(new Date(t.date), "dd MMM yyyy"),
      t.description,
      t.category || "Other",
      t.paymentMode || "Cash",
      t.type === "credit" ? Number(t.amount).toLocaleString("en-IN") : "-",
      t.type === "debit" ? Number(t.amount).toLocaleString("en-IN") : "-",
      Number(t.balance).toLocaleString("en-IN"),
    ]);

    autoTable(doc, {
      startY: 58,
      head: [columns],
      body: rows,
      theme: "grid",
      styles: { fontSize: 9 },
      headStyles: { fillColor: [46, 204, 113] },
    });

    // // Totals
    // const totalCredit = displayTransactions
    //   .filter((t) => t.type === "credit")
    //   .reduce((s, t) => s + Number(t.amount), 0);

    // const totalDebit = displayTransactions
    //   .filter((t) => t.type === "debit")
    //   .reduce((s, t) => s + Number(t.amount), 0);

    // const net = totalCredit - totalDebit;

    let y = doc.lastAutoTable.finalY + 10;

    // doc.setFont("helvetica", "bold");
    // doc.text(
    //   `Total Credit : ₹ ${totalCredit.toLocaleString("en-IN")}`,
    //   pageWidth - 90,
    //   y
    // );
    // doc.text(
    //   `Total Debit  : ₹ ${totalDebit.toLocaleString("en-IN")}`,
    //   pageWidth - 90,
    //   y + 8
    // );
    // doc.text(
    //   `Net Balance  : ₹ ${net.toLocaleString("en-IN")}`,
    //   pageWidth - 90,
    //   y + 16
    // );

    // Signature
    let signY = y + 30;
    doc.line(pageWidth - 90, signY, pageWidth - 20, signY);
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text("Authorized Signature", pageWidth - 90, signY + 6);

    doc.save(`ledger_${supplier.name}.pdf`);
  };

  const exportExcel = () => {
    const rows = displayTransactions.map((t) => ({
      Date: format(new Date(t.date), "dd MMM yyyy"),
      Description: t.description,
      Category: t.category,
      Mode: t.paymentMode,
      Credit: t.type === "credit" ? t.amount : "",
      Debit: t.type === "debit" ? t.amount : "",
      Balance: t.balance,
    }));

    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Ledger");

    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });

    const file = new Blob([excelBuffer], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });

saveAs(file, `ledger_${supplier.name}.xlsx`);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/suppliers")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>

          <div>
            <h1 className="text-2xl font-bold">{supplier.name}</h1>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Phone className="w-3 h-3" /> {supplier.phone}
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowFilter(!showFilter)}>
            Filter
          </Button>

          <Button variant="outline" onClick={generatePDF}>
            <Download className="mr-2 h-4 w-4" /> PDF
          </Button>

          <Button variant="outline" onClick={exportExcel}>
            Excel
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <Button
          className="bg-red-600"
          onClick={() => {
            setTxType("debit");
            setIsTxDialogOpen(true);
          }}
        >
          <ArrowUpRight className="mr-2" /> You Got (Debit)
        </Button>

        <Button
          className="bg-green-600"
          onClick={() => {
            setTxType("credit");
            setIsTxDialogOpen(true);
          }}
        >
          <ArrowDownLeft className="mr-2" /> You Gave (Credit)
        </Button>
      </div>

      {showFilter && (
        <div className="flex gap-3 mb-4 bg-black p-3 rounded">
          <div>
            <Label>From</Label>
            <Input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
            />
          </div>

          <div>
            <Label>To</Label>
            <Input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
            />
          </div>

          <div className="flex items-end gap-2">
            <Button onClick={() => setShowFilter(false)}>Apply</Button>

            <Button
              variant="outline"
              onClick={() => {
                setFromDate("");
                setToDate("");
                setShowFilter(false);
              }}
            >
              Clear
            </Button>
          </div>
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>

        <CardContent>
          {displayTransactions.length === 0 ? (
            <p className="text-gray-500 text-center">No transactions yet.</p>
          ) : (
            displayTransactions.map((t) => (
              <div
                key={t._id}
                className="flex justify-between items-center py-3 border-b"
              >
                <div>
                  <p>{format(new Date(t.date), "dd MMM yyyy")}</p>

                  <p className="text-sm text-gray-500">{t.description}</p>

                  <p className="text-xs text-yellow-400">
                    Mode: {t.paymentMode || "Cash"}
                  </p>

                  <p className="text-xs text-blue-400">
                    Category: {t.category || "Other"}
                  </p>
                </div>

                <div
                  className={`font-semibold ${
                    t.type === "credit" ? "text-green-600" : "text-red-600"
                  }`}
                >
                  {t.type === "credit"
                    ? `+₹${Number(t.amount).toLocaleString("en-IN")}`
                    : `-₹${Number(t.amount).toLocaleString("en-IN")}`}
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => handleDelete(t._id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Dialog
        open={isTxDialogOpen}
        onOpenChange={(open) => {
          setIsTxDialogOpen(open);

          if (open) {
            resetTransactionForm();
          }

          if (!open) {
            resetTransactionForm();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Transaction</DialogTitle>
          </DialogHeader>

          <div className="space-y-5">
            <div className="flex flex-col gap-2">
              <Label>Amount</Label>
              <Input
                type="text"
                placeholder="Enter amount"
                value={txAmount}
                onChange={(e) => {
                  const value = e.target.value;

                  if (!/^\d*$/.test(value)) return;

                  setTouched((p) => ({ ...p, amount: true }));

                  if (value.length > 10) {
                    setAmountOverflow(true);
                    return;
                  }

                  setAmountOverflow(false);
                  setTxAmount(value);
                }}
                onBlur={() => setTouched((p) => ({ ...p, amount: true }))}
              />

              {touched.amount && errors.amount && (
                <p className="text-red-500 text-xs">{errors.amount}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label>Description</Label>
              <Textarea
                placeholder="Enter description (e.g. Office rent)"
                value={txDesc}
                onChange={(e) => {
                  let val = e.target.value;

                  if (/^[0-9]*$/.test(val)) return;

                  if (val.length === 1) {
                    val = val.toUpperCase();
                  }

                  setTxDesc(val);
                }}
                onBlur={() => setTouched((p) => ({ ...p, desc: true }))}
              />

              {touched.desc && errors.desc && (
                <p className="text-red-500 text-xs">{errors.desc}</p>
              )}
            </div>

    
            <div className="flex flex-col gap-2">
              <Label>Category</Label>
              <select
                value={txCategory}
                onChange={(e) => setTxCategory(e.target.value)}
                className="
      w-full h-11 px-4
      rounded-md
      bg-background
      border border-input
      text-sm
      focus-visible:outline-none
      focus-visible:ring-2
      focus-visible:ring-ring
      focus-visible:ring-offset-2
      disabled:cursor-not-allowed
      disabled:opacity-50
    "
              >
                <option value="">Select category</option>
                <option value="Sales">Sales</option>
                <option value="Purchase">Purchase</option>
                <option value="Expense">Expense</option>
                <option value="Loan">Loan</option>
                <option value="Salary">Salary</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="flex flex-col gap-2">
              <Label>Payment Mode</Label>
              <select
                value={txPaymentMode}
                onChange={(e) => setTxPaymentMode(e.target.value)}
                className="
      w-full h-11 px-4
      rounded-md
      bg-background
      border border-input
      text-sm
      focus-visible:outline-none
      focus-visible:ring-2
      focus-visible:ring-ring
      focus-visible:ring-offset-2
      disabled:cursor-not-allowed
      disabled:opacity-50
    "
              >
                <option value="">Select payment mode</option>
                <option value="Cash">Cash</option>
                <option value="UPI">UPI</option>
                <option value="Bank">Bank Transfer</option>
                <option value="Cheque">Cheque</option>
                <option value="Card">Card</option>
              </select>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsTxDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddTransaction} disabled={!isFormValid}>
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    
  );
}
