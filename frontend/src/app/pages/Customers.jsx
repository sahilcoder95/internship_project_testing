import React, { useState, useEffect } from "react";
import { useMockBackend } from "@/app/context/MockBackendContext";
import { useNavigate } from "react-router-dom";

import {
  Search,
  Plus,
  MoreVertical,
  Phone,
  Mail,
  Trash2,
  Edit2,
  FileText,
  Users
} from "lucide-react";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from "@/components/ui/table";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from "@/components/ui/dialog";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";



const customerSchema = z.object({
name: z.string().min(2).regex(/[A-Za-z]/),
phone: z.string().regex(/^[0-9]{10}$/),
email: z.string().email(),
address: z.string().min(3)
});



export default function Customers() {

const {
customers,
addCustomer,
updateCustomer,
deleteCustomer,
getCustomerBalance,
fetchCustomers,
user
} = useMockBackend();

const navigate = useNavigate();

const [searchTerm,setSearchTerm]=useState("");
const [isDialogOpen,setIsDialogOpen]=useState(false);
const [editingCustomer,setEditingCustomer]=useState(null);

const [page,setPage]=useState(1);

const perPage=10;



useEffect(()=>{
fetchCustomers();
},[]);



/* SEARCH */

const filteredCustomers=customers.filter(c=>
c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
c.phone.includes(searchTerm)
);



/* PAGINATION */

const totalPages=Math.ceil(filteredCustomers.length/perPage);

const paginatedCustomers=filteredCustomers.slice(
(page-1)*perPage,
page*perPage
);



/* FORM */

const form=useForm({
resolver:zodResolver(customerSchema),
mode:"onChange",
defaultValues:{
name:"",
phone:"",
email:"",
address:""
}
});



/* SUBMIT */

const onSubmit=(data)=>{

if(editingCustomer){
updateCustomer(editingCustomer._id,data);
}else{
addCustomer(data);
}

setIsDialogOpen(false);
setEditingCustomer(null);
form.reset();

};



/* EDIT */

const handleEdit=(customer)=>{

setEditingCustomer(customer);

form.reset({
name:customer.name,
phone:customer.phone,
email:customer.email,
address:customer.address
});

setIsDialogOpen(true);

};



/* DELETE */

const handleDelete=(id)=>{
if(confirm("Are you sure you want to deactivate this customer?")){
deleteCustomer(id);
}
};



return(

<div className="space-y-6">


{/* HEADER */}

<div className="flex justify-between items-center">

<div>
<h1 className="text-3xl font-bold">Customers</h1>
<p className="text-gray-500">Manage your customers</p>
</div>

<Button onClick={()=>{

form.reset();
setEditingCustomer(null);
setIsDialogOpen(true);

}}>
<Plus className="mr-2 h-4 w-4"/>
Add Customer
</Button>

</div>



{/* SEARCH */}

<div className="flex items-center gap-2 bg-white dark:bg-gray-800 p-2 rounded-lg border shadow-sm w-full md:w-96">

<Search className="w-5 h-5 text-gray-400"/>

<input
type="text"
placeholder="Search customer..."
className="bg-transparent outline-none w-full"
value={searchTerm}
onChange={(e)=>{
setSearchTerm(e.target.value);
setPage(1);
}}
/>

</div>



{/* TABLE */}

<div className="bg-white dark:bg-gray-800 rounded-xl border shadow-sm overflow-hidden">

<Table>

<TableHeader>
<TableRow>
<TableHead>Customer</TableHead>
<TableHead>Contact</TableHead>
<TableHead>Balance</TableHead>
<TableHead className="text-right">Actions</TableHead>
</TableRow>
</TableHeader>



<TableBody>

{paginatedCustomers.length===0 && (

<TableRow>

<TableCell colSpan={4} className="text-center py-16 text-gray-500">

<div className="flex flex-col items-center gap-3">

<Users className="w-10 h-10 opacity-40"/>

<p className="text-lg font-medium">
No customers found
</p>

<p className="text-sm text-gray-400">
Add your first customer to start tracking transactions
</p>

</div>

</TableCell>

</TableRow>

)}



{paginatedCustomers.map(customer=>{

const balance=getCustomerBalance(customer._id);

return(

<TableRow
key={customer._id}
onClick={()=>navigate(`/ledger/${customer._id}`)}
className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/40 transition"
>

<TableCell>

<div className="flex items-center gap-3">

<Avatar>
<AvatarFallback>
{customer.name.charAt(0)}
</AvatarFallback>
</Avatar>

<p className="font-medium">{customer.name}</p>

</div>

</TableCell>



<TableCell>

<div>
<Phone className="inline w-3 h-3 mr-1"/>
{customer.phone}
</div>

<div className="text-xs text-gray-500">
<Mail className="inline w-3 h-3 mr-1"/>
{customer.email}
</div>

</TableCell>



<TableCell>

<span className={
balance>0
?"text-green-600"
:balance<0
?"text-red-600"
:"text-gray-500"
}>

{balance===0
?"Settled"
:balance>0
?`+₹${balance}`
:`-₹${Math.abs(balance)}`}

</span>

</TableCell>



<TableCell
className="text-right"
onClick={(e)=>e.stopPropagation()}
>

<DropdownMenu>

<DropdownMenuTrigger asChild>
<Button variant="ghost" size="icon">
<MoreVertical/>
</Button>
</DropdownMenuTrigger>

<DropdownMenuContent align="end">

<DropdownMenuItem
onClick={()=>navigate(`/ledger/${customer._id}`)}
>
<FileText className="mr-2 h-4 w-4"/>
View Ledger
</DropdownMenuItem>

<DropdownMenuItem
onClick={()=>handleEdit(customer)}
>
<Edit2 className="mr-2 h-4 w-4"/>
Edit
</DropdownMenuItem>

{user?.role==="owner" &&(

<DropdownMenuItem
className="text-red-600"
onClick={()=>handleDelete(customer._id)}
>
<Trash2 className="mr-2 h-4 w-4"/>
Deactivate
</DropdownMenuItem>

)}

</DropdownMenuContent>

</DropdownMenu>

</TableCell>

</TableRow>

);

})}

</TableBody>

</Table>

</div>



{/* PAGINATION */}

{filteredCustomers.length>perPage &&(

<div className="flex justify-center items-center gap-2 mt-8">

<Button
variant="outline"
size="sm"
disabled={page===1}
onClick={()=>setPage(page-1)}
>
Prev
</Button>



{Array.from({length:totalPages},(_,index)=>{

const pageNumber=index+1;

return(

<Button
key={pageNumber}
size="sm"
variant={page===pageNumber?"default":"outline"}
className="min-w-[36px]"
onClick={()=>setPage(pageNumber)}
>
{pageNumber}
</Button>

);

})}



<Button
variant="outline"
size="sm"
disabled={page===totalPages}
onClick={()=>setPage(page+1)}
>
Next
</Button>

</div>

)}



{/* DIALOG */}

<Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>

<DialogContent>

<DialogHeader>

<DialogTitle>
{editingCustomer?"Edit Customer":"Add Customer"}
</DialogTitle>

<DialogDescription>
Enter customer details
</DialogDescription>

</DialogHeader>



<form onSubmit={form.handleSubmit(onSubmit)}>

<div className="grid gap-4 py-4">

<Input placeholder="Name" {...form.register("name")}/>
<p className="text-red-500 text-sm">
{form.formState.errors.name?.message}
</p>

<Input placeholder="Phone" {...form.register("phone")}/>
<p className="text-red-500 text-sm">
{form.formState.errors.phone?.message}
</p>

<Input placeholder="Email" {...form.register("email")}/>
<p className="text-red-500 text-sm">
{form.formState.errors.email?.message}
</p>

<Input placeholder="Address" {...form.register("address")}/>
<p className="text-red-500 text-sm">
{form.formState.errors.address?.message}
</p>

</div>

<DialogFooter>

<Button type="submit" disabled={!form.formState.isValid}>
{editingCustomer?"Update":"Save"}
</Button>

</DialogFooter>

</form>

</DialogContent>

</Dialog>

</div>

);

}