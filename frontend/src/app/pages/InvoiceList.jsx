import React, { useEffect, useState } from "react";
import api from "@/lib/api";

export default function InvoiceList(){

  const [invoices,setInvoices] = useState([]);

  useEffect(()=>{
    loadInvoices();
  },[]);

  const loadInvoices = async () => {

    try{
      const res = await api.get("/invoices");
      setInvoices(res.data.invoices);
    }catch{
      console.log("error loading invoices");
    }

  };

  return(

    <div className="max-w-6xl mx-auto">

      <h1 className="text-2xl font-bold mb-6">
        Invoice History
      </h1>

      <table className="w-full border">

        <thead className="bg-gray-800 text-white">
          <tr>
            <th className="p-2">Invoice</th>
            <th className="p-2">Customer</th>
            <th className="p-2">Amount</th>
            <th className="p-2">Status</th>
          </tr>
        </thead>

        <tbody>

          {invoices.map(inv => (

            <tr key={inv._id} className="border-b">

              <td className="p-2">
                {inv.invoiceNumber}
              </td>

              <td className="p-2">
                {inv.customerId?.name}
              </td>

              <td className="p-2">
                ₹{inv.totalAmount}
              </td>

              <td className="p-2">

                <span
                  className={
                    inv.status === "paid"
                      ? "text-green-500 font-bold"
                      : "text-yellow-500 font-bold"
                  }
                >
                  {inv.status}
                </span>

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
}