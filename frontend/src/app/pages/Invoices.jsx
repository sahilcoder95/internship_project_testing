import React, { useState } from "react";
import api from "@/lib/api";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

import { Plus, Trash2 } from "lucide-react";
import { useMockBackend } from "@/app/context/MockBackendContext";

export default function Invoices() {

  const { customers } = useMockBackend();

  const [customerId, setCustomerId] = useState("");
  const [tax, setTax] = useState(0);

  const [items, setItems] = useState([
    { name: "", quantity: 1, price: 0, total: 0 }
  ]);

  // Currency format
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR"
    }).format(amount);
  };

  // Calculate subtotal
  const calculateSubtotal = () => {
    return items.reduce((sum, item) => sum + item.total, 0);
  };

  const subtotal = calculateSubtotal();
  const total = subtotal + Number(tax);

  // Add item
  const addItem = () => {
    setItems([
      ...items,
      { name: "", quantity: 1, price: 0, total: 0 }
    ]);
  };

  // Remove item
  const removeItem = (index) => {
    const updated = [...items];
    updated.splice(index, 1);
    setItems(updated);
  };

  // Update item
  const updateItem = (index, field, value) => {

    const updated = [...items];
    updated[index][field] = value;

    const qty = Number(updated[index].quantity);
    const price = Number(updated[index].price);

    updated[index].total = qty * price;

    setItems(updated);
  };

  // Create invoice
  const createInvoice = async () => {

    if (!customerId) {
      alert("Please select customer");
      return;
    }

    try {

      await api.post("/invoices", {
        customerId,
        items,
        tax,
        totalAmount: total
      });

      alert("Invoice created successfully");

      setItems([{ name: "", quantity: 1, price: 0, total: 0 }]);
      setTax(0);
      setCustomerId("");

    } catch (err) {

      alert("Failed to create invoice");

    }
  };

  return (

    <div className="max-w-6xl mx-auto space-y-6">

      <h1 className="text-2xl font-bold">Create Invoice</h1>

      {/* CUSTOMER SECTION */}

      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Invoice Details</CardTitle>
        </CardHeader>

        <CardContent className="space-y-2">

          <Label>Customer</Label>

          <select
            value={customerId}
            onChange={(e) => setCustomerId(e.target.value)}
            className="w-full h-11 px-3 border rounded-md bg-background"
          >
            <option value="">Select Customer</option>

            {customers.map((c) => (
              <option key={c._id} value={c._id}>
                {c.name} ({c.phone})
              </option>
            ))}

          </select>

        </CardContent>
      </Card>

      {/* ITEMS SECTION */}

      <Card className="shadow-md">

        <CardHeader>
          <CardTitle>Invoice Items</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">

          {/* Header Row */}

          <div className="grid grid-cols-[4fr_1fr_1fr_1fr_auto] text-sm font-semibold text-muted-foreground">
            <span>Product</span>
            <span>Qty</span>
            <span>Price</span>
            <span>Total</span>
            <span></span>
          </div>

          {/* Items */}

          {items.map((item, index) => (

            <div
              key={index}
              className="grid grid-cols-[4fr_1fr_1fr_1fr_auto] gap-3 items-center"
            >

              <Input
                placeholder="Product name"
                value={item.name}
                onChange={(e) =>
                  updateItem(index, "name", e.target.value)
                }
              />

              <Input
                type="number"
                value={item.quantity}
                onChange={(e) =>
                  updateItem(index, "quantity", e.target.value)
                }
              />

              <Input
                type="number"
                value={item.price}
                onChange={(e) =>
                  updateItem(index, "price", e.target.value)
                }
              />

              <Input value={item.total} readOnly />

              <Button
                size="icon"
                variant="ghost"
                onClick={() => removeItem(index)}
              >
                <Trash2 size={16} />
              </Button>

            </div>

          ))}

          <Button variant="outline" onClick={addItem}>
            <Plus className="mr-2 h-4 w-4" />
            Add Item
          </Button>

        </CardContent>

      </Card>

      {/* TOTAL SECTION */}

      <Card className="shadow-md">

        <CardHeader>
          <CardTitle>Totals</CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">

          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium">
              {formatCurrency(subtotal)}
            </span>
          </div>

          <div className="flex justify-between items-center">

            <Label>Tax</Label>

            <Input
              type="number"
              className="w-32"
              value={tax}
              onChange={(e) => setTax(e.target.value)}
            />

          </div>

          <div className="border-t pt-3 flex justify-between text-lg font-semibold">

            <span>Total</span>

            <span>
              {formatCurrency(total)}
            </span>

          </div>

          <Button
            size="lg"
            className="w-full"
            onClick={createInvoice}
          >
            Create Invoice
          </Button>

        </CardContent>

      </Card>

    </div>
  );
}