import React from "react";
import { useMockBackend } from "@/app/context/MockBackendContext";
import {
  Users,
  ArrowUpRight,
  ArrowDownLeft,
  Wallet,
  Activity,
} from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { motion } from "framer-motion";

export default function Dashboard() {

const { getDashboardStats, transactions } = useMockBackend();
const stats = getDashboardStats();

const chartData = transactions.slice(-7).map((t) => ({
name: new Date(t.date).toLocaleDateString("en-US",{ weekday:"short"}),
amount: t.amount,
}));

return (

<div className="space-y-8">

{/* HEADER */}

<div className="flex items-center justify-between">

<div>

<h1 className="text-3xl font-bold tracking-tight">
Dashboard
</h1>

<p className="text-sm text-muted-foreground">
Overview of your business activity
</p>

</div>

<div className="flex items-center gap-2 text-sm text-muted-foreground">

<Activity className="w-4 h-4" />

Last updated: just now

</div>

</div>



{/* STATS CARDS */}

<motion.div
initial={{opacity:0,y:10}}
animate={{opacity:1,y:0}}
className="grid gap-6 md:grid-cols-2 lg:grid-cols-4"
>

{/* TOTAL CUSTOMERS */}

<Card className="border shadow-sm hover:shadow-md transition">

<CardContent className="flex items-center justify-between p-6">

<div>

<p className="text-sm text-muted-foreground">
Total Customers
</p>

<p className="text-3xl font-bold">
{stats.totalCustomers}
</p>

</div>

<div className="bg-blue-100 p-3 rounded-xl">

<Users className="text-blue-600 w-5 h-5"/>

</div>

</CardContent>

</Card>



{/* CREDIT */}

<Card className="border shadow-sm hover:shadow-md transition">

<CardContent className="flex items-center justify-between p-6">

<div>

<p className="text-sm text-muted-foreground">
You'll Get (Credit)
</p>

<p className="text-3xl font-bold text-green-600">
₹{stats.totalCredit.toLocaleString()}
</p>

</div>

<div className="bg-green-100 p-3 rounded-xl">

<ArrowUpRight className="text-green-600 w-5 h-5"/>

</div>

</CardContent>

</Card>



{/* DEBIT */}

<Card className="border shadow-sm hover:shadow-md transition">

<CardContent className="flex items-center justify-between p-6">

<div>

<p className="text-sm text-muted-foreground">
You'll Give (Debit)
</p>

<p className="text-3xl font-bold text-red-600">
₹{stats.totalDebit.toLocaleString()}
</p>

</div>

<div className="bg-red-100 p-3 rounded-xl">

<ArrowDownLeft className="text-red-600 w-5 h-5"/>

</div>

</CardContent>

</Card>



{/* NET BALANCE */}

<Card className="border shadow-sm hover:shadow-md transition">

<CardContent className="flex items-center justify-between p-6">

<div>

<p className="text-sm text-muted-foreground">
Net Balance
</p>

<p className="text-3xl font-bold text-blue-600">
₹{stats.netBalance.toLocaleString()}
</p>

</div>

<div className="bg-blue-100 p-3 rounded-xl">

<Wallet className="text-blue-600 w-5 h-5"/>

</div>

</CardContent>

</Card>

</motion.div>



{/* CHART */}

<Card className="border shadow-sm">

<CardHeader>

<CardTitle>
Recent Activity
</CardTitle>

</CardHeader>



<CardContent className="h-[320px]">

<ResponsiveContainer width="100%" height="100%">

<AreaChart data={chartData}>

<CartesianGrid
strokeDasharray="3 3"
vertical={false}
stroke="#e5e7eb"
/>

<XAxis dataKey="name" stroke="#6b7280"/>

<YAxis stroke="#6b7280"/>

<Tooltip
contentStyle={{
backgroundColor:"#ffffff",
border:"1px solid #e5e7eb",
borderRadius:"8px"
}}
/>

<Area
type="monotone"
dataKey="amount"
stroke="#2563eb"
fill="url(#colorGradient)"
strokeWidth={3}
/>

<defs>

<linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">

<stop offset="5%" stopColor="#2563eb" stopOpacity={0.4}/>

<stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>

</linearGradient>

</defs>

</AreaChart>

</ResponsiveContainer>

</CardContent>

</Card>

</div>

);

}