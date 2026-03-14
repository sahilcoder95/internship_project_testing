import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMockBackend } from "@/app/context/MockBackendContext";
import { useNavigate } from "react-router-dom";

import {
  BookOpen,
  Loader2,
  Mail,
  Lock,
  User,
  Building2
} from "lucide-react";

import { motion } from "framer-motion";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger
} from "@/components/ui/tabs";

import { ImageWithFallback } from "@/app/components/figma/ImageWithFallback";



const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "Password must be at least 6 characters")
});

const registerSchema = z
  .object({
    name: z.string().min(2, "Name required"),
    businessName: z.string().min(2, "Business name required"),
    email: z.string().email("Invalid email"),
    password: z.string().min(6, "Password must be 6+ characters"),
    confirmPassword: z.string()
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"]
  });



export default function Auth() {

  const { login, register } = useMockBackend();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const [activeTab, setActiveTab] = useState("login");




  const loginForm = useForm({
    resolver: zodResolver(loginSchema)
  });

  const registerForm = useForm({
    resolver: zodResolver(registerSchema)
  });



  const onLogin = async (data) => {

    setIsLoading(true);
    setAuthError("");

    try {

      const res = await login(data.email, data.password);

      localStorage.setItem("user", JSON.stringify(res.user));
      localStorage.setItem("token", res.user.token);

      if (res.user.role === "admin") navigate("/admin");
      else if (res.user.role === "manager") navigate("/manager");
      else if (res.user.role === "staff") navigate("/staff");
      else navigate("/user");

    }
    catch (err) {
      setAuthError(err.message);
    }
    finally {
      setIsLoading(false);
    }

  };



  const onRegister = async (data) => {

    setIsLoading(true);

    try {

      await register(
        data.name,
        data.businessName,
        data.email,
        data.password
      );

      navigate("/");

    }
    finally {
      setIsLoading(false);
    }

  };





  return (

<div className="min-h-screen grid lg:grid-cols-2 bg-gray-950">



<div className="flex items-center justify-center p-8">

<motion.div
initial={{ opacity: 0, y: 25 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.5 }}
className="w-full max-w-md p-8 rounded-2xl bg-gray-900/70 backdrop-blur-xl border border-gray-800 shadow-2xl"
>



<div className="flex flex-col items-center text-center space-y-3 mb-8">

<div className="bg-blue-600 p-3 rounded-xl">
<BookOpen className="text-white w-7 h-7"/>
</div>

<h1 className="text-3xl font-bold text-white">
{activeTab === "login" ? "Welcome back" : "Create your account"}
</h1>

<p className="text-gray-400 text-sm">
{activeTab === "login"
? "Manage your business finances with ease"
: "Start managing your business smarter with our platform"}
</p>

</div>



<Tabs
defaultValue="login"
onValueChange={(value)=>setActiveTab(value)}
>

<TabsList className="grid grid-cols-2 mb-8 bg-gray-800">

<TabsTrigger value="login">
Login
</TabsTrigger>

<TabsTrigger value="register">
Register
</TabsTrigger>

</TabsList>




<TabsContent value="login">

<Card className="border-0 shadow-none bg-transparent">

<form onSubmit={loginForm.handleSubmit(onLogin)}>

<CardContent className="space-y-5 px-0">



<div className="space-y-2">

<Label className="text-gray-300">
Email
</Label>

<div className="relative">

<Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>

<Input
className="pl-10 h-11 bg-gray-950 border-gray-700 text-white"
placeholder="Enter your email"
{...loginForm.register("email")}
/>

</div>

</div>




<div className="space-y-2">

<Label className="text-gray-300">
Password
</Label>

<div className="relative">

<Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>

<Input
type="password"
className="pl-10 h-11 bg-gray-950 border-gray-700 text-white"
placeholder="Enter password"
{...loginForm.register("password")}
/>

</div>

</div>


{authError && (
<p className="text-red-500 text-sm">
{authError}
</p>
)}

</CardContent>



<CardFooter className="px-0">

<Button
type="submit"
className="w-full h-11 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
disabled={isLoading}
>

{isLoading ? (
<Loader2 className="mr-2 h-4 w-4 animate-spin"/>
) : (
"Sign In"
)}

</Button>

</CardFooter>

</form>

</Card>

</TabsContent>




<TabsContent value="register">

<Card className="border-0 shadow-none bg-transparent">

<form onSubmit={registerForm.handleSubmit(onRegister)}>

<CardContent className="space-y-5 px-0">


<div className="relative">
<User className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>
<Input
placeholder="Your Name"
className="pl-10 h-11 bg-gray-950 border-gray-700 text-white"
{...registerForm.register("name")}
/>
</div>


<div className="relative">
<Building2 className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>
<Input
placeholder="Business Name"
className="pl-10 h-11 bg-gray-950 border-gray-700 text-white"
{...registerForm.register("businessName")}
/>
</div>


<div className="relative">
<Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>
<Input
placeholder="Email"
className="pl-10 h-11 bg-gray-950 border-gray-700 text-white"
{...registerForm.register("email")}
/>
</div>


<div className="relative">
<Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>
<Input
type="password"
placeholder="Password"
className="pl-10 h-11 bg-gray-950 border-gray-700 text-white"
{...registerForm.register("password")}
/>
</div>


<div className="relative">
<Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400"/>
<Input
type="password"
placeholder="Confirm Password"
className="pl-10 h-11 bg-gray-950 border-gray-700 text-white"
{...registerForm.register("confirmPassword")}
/>
</div>


</CardContent>


<CardFooter className="px-0">

<Button
type="submit"
className="w-full h-11 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
disabled={isLoading}
>

{isLoading ? (
<Loader2 className="mr-2 h-4 w-4 animate-spin"/>
) : (
"Create Account"
)}

</Button>

</CardFooter>

</form>

</Card>

</TabsContent>

</Tabs>

</motion.div>

</div>




<div className="hidden lg:block relative">

<ImageWithFallback
src="https://images.unsplash.com/photo-1557777948-261e80e1abc7"
alt="Office Workspace"
className="absolute inset-0 w-full h-full object-cover opacity-80"
/>

</div>

</div>

  );
}