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


/* ---------------- VALIDATION ---------------- */

const supplierSchema = z.object({
  name: z.string().min(2).regex(/[A-Za-z]/),
  phone: z.string().regex(/^\d{10}$/),
  email: z.string().email(),
  address: z.string().min(3)
});


export default function Suppliers() {

const navigate = useNavigate();

const {
  suppliers,
  fetchSuppliers,
  addSupplier,
  updateSupplier,
  deleteSupplier
} = useMockBackend();

const [searchTerm,setSearchTerm] = useState("");
const [isDialogOpen,setIsDialogOpen] = useState(false);
const [editingSupplier,setEditingSupplier] = useState(null);

const [page,setPage] = useState(1);

const perPage = 10;


/* ---------------- FETCH DATA ---------------- */

useEffect(()=>{
  fetchSuppliers();
},[]);


/* ---------------- SEARCH ---------------- */

const filteredSuppliers = suppliers.filter(s =>
  s.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
  s.phone?.includes(searchTerm)
);


/* ---------------- PAGINATION ---------------- */

const totalPages = Math.ceil(filteredSuppliers.length / perPage);

const paginatedSuppliers = filteredSuppliers.slice(
  (page-1)*perPage,
  page*perPage
);


/* ---------------- FORM ---------------- */

const form = useForm({
  resolver: zodResolver(supplierSchema),
  mode:"onChange",
  defaultValues:{
    name:"",
    phone:"",
    email:"",
    address:""
  }
});


/* ---------------- SUBMIT ---------------- */

const onSubmit = async(data)=>{

  if(editingSupplier){
    await updateSupplier(editingSupplier._id,data);
  }else{
    await addSupplier(data);
  }

  setIsDialogOpen(false);
  setEditingSupplier(null);
  form.reset();

};


/* ---------------- EDIT ---------------- */

const handleEdit = (supplier)=>{

  setEditingSupplier(supplier);

  form.reset({
    name:supplier.name,
    phone:supplier.phone,
    email:supplier.email || "",
    address:supplier.address
  });

  setIsDialogOpen(true);

};


/* ---------------- DELETE ---------------- */

const handleDelete = (id)=>{

  if(confirm("Delete this supplier?")){
    deleteSupplier(id);
  }

};


/* ---------------- UI ---------------- */

return(

<div className="space-y-6">


{/* HEADER */}

<div className="flex justify-between items-center">

<div>
<h1 className="text-3xl font-bold">Suppliers</h1>
<p className="text-gray-500">Manage your suppliers</p>
</div>

<Button onClick={()=>{
form.reset();
setEditingSupplier(null);
setIsDialogOpen(true);
}}>
<Plus className="mr-2 h-4 w-4"/>
Add Supplier
</Button>

</div>



{/* SEARCH */}

<div className="flex items-center gap-2 bg-white dark:bg-gray-800 p-2 rounded-lg border shadow-sm w-full md:w-96">

<Search className="w-5 h-5 text-gray-400"/>

<input
type="text"
placeholder="Search supplier..."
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
<TableHead>Supplier</TableHead>
<TableHead>Contact</TableHead>
<TableHead className="text-right">Actions</TableHead>
</TableRow>
</TableHeader>


<TableBody>

{/* EMPTY STATE */}

{paginatedSuppliers.length === 0 && (

<TableRow>

<TableCell colSpan={3} className="text-center py-16 text-gray-500">

<div className="flex flex-col items-center gap-3">

<Users className="w-10 h-10 opacity-40"/>

<p className="text-lg font-medium">
No suppliers found
</p>

<p className="text-sm text-gray-400">
Add your first supplier to start managing purchases
</p>

</div>

</TableCell>

</TableRow>

)}



{/* SUPPLIER ROWS */}

{paginatedSuppliers.map((supplier)=> (

<TableRow
key={supplier._id}
className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700/40 transition"
onClick={()=>navigate(`/ledger/supplier/${supplier._id}`)}
>

<TableCell>

<div className="flex items-center gap-3">

<Avatar>
<AvatarFallback>
{supplier.name?.charAt(0)}
</AvatarFallback>
</Avatar>

<div>
<p className="font-medium">{supplier.name}</p>
<p className="text-xs text-gray-500">
Added {supplier.createdAt ? new Date(supplier.createdAt).toLocaleDateString() : "—"}
</p>
</div>

</div>

</TableCell>



<TableCell>

<div className="text-sm">
<Phone className="inline w-3 h-3 mr-1"/>
{supplier.phone}
</div>

{supplier.email &&(
<div className="text-xs text-gray-500">
<Mail className="inline w-3 h-3 mr-1"/>
{supplier.email}
</div>
)}

</TableCell>



<TableCell
className="text-right"
onClick={(e)=>e.stopPropagation()}
>

<DropdownMenu>

<DropdownMenuTrigger asChild>
<Button variant="ghost" size="icon">
<MoreVertical className="h-4 w-4"/>
</Button>
</DropdownMenuTrigger>

<DropdownMenuContent align="end">

<DropdownMenuItem onClick={()=>handleEdit(supplier)}>
<Edit2 className="mr-2 h-4 w-4"/>
Edit
</DropdownMenuItem>

<DropdownMenuItem
className="text-red-600"
onClick={()=>handleDelete(supplier._id)}
>
<Trash2 className="mr-2 h-4 w-4"/>
Delete
</DropdownMenuItem>

</DropdownMenuContent>

</DropdownMenu>

</TableCell>

</TableRow>

))}

</TableBody>

</Table>

</div>



{/* PAGINATION */}

{filteredSuppliers.length > perPage && (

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
{editingSupplier ? "Edit Supplier" : "Add Supplier"}
</DialogTitle>

<DialogDescription>
Enter supplier details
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
{editingSupplier ? "Update" : "Save"}
</Button>

</DialogFooter>

</form>

</DialogContent>

</Dialog>

</div>

);

}