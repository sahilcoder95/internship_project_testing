  import React, { createContext, useContext, useState, useEffect } from "react";
  import { toast } from "sonner";
  import api from "@/lib/api";

  const MockBackendContext = createContext();

  export const MockBackendProvider = ({ children }) => {

    const [user, setUser] = useState(() => {
      const stored = localStorage.getItem("user");
      return stored ? JSON.parse(stored) : null;
    });

    const [customers, setCustomers] = useState([]);
    const [suppliers, setSuppliers] = useState([]);   
    const [transactions, setTransactions] = useState([]);
  const [totalCustomers, setTotalCustomers] = useState(0);


  const login = async (email, password) => {
    try {
      const res = await api.post("/auth/login", { email, password });

      const user = res.data.user;
      const token = res.data.token;   

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));
      setUser(user);

      toast.success("Login successful");
    } catch (err) {
      toast.error(
        err.response?.data?.msg || "Invalid email or password"
      );
      throw err;
    }
  };

    const register = async (name, businessName, email, password) => {
      try {
        await api.post("/auth/register", {
          name,
          businessName,
          email,
          password,
        });
        toast.success("Registration successful");
      } catch (err) {
        toast.error(err.response?.data?.message || "Register failed");
        throw err;
      }
    };

    const updateProfile = async (data) => {
    try {
      const res = await api.put("/auth/profile", data);

      const updatedUser = res.data.user;

      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));

      toast.success("Profile updated");
      return updatedUser;
    } catch (err) {
      toast.error("Profile update failed");
      throw err;
    }
  };

    const logout = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      setUser(null);
      toast.success("Logged out successfully");
    };
    

  const fetchCustomers = async (page = 1, search = "") => {
    try {
      const res = await api.get(
        `/customer?page=${page}&limit=20&search=${search}`
      );

      setCustomers(res.data.customers);

      // 🔥 IMPORTANT
      setTotalCustomers(res.data.totalCustomers);

      return {
        totalPages: res.data.totalPages,
        currentPage: res.data.currentPage,
      };

    } catch {
      toast.error("Failed to load customers");
    }
  };

  const addCustomer = async (data) => {
    try {
      const res = await api.post("/customer", data);  
      setCustomers((prev) => [res.data.customer, ...prev]);
      toast.success("Customer added");
    } catch {
      toast.error("Failed to add customer");
    }
  };

    const updateCustomer = async (id, data) => {
      try {
        const res = await api.put(`/customer/${id}`, data);
        setCustomers((prev) =>
          prev.map((c) => (c._id === id ? res.data.customer : c))
        );
        toast.success("Customer updated");
      } catch {
        toast.error("Failed to update customer");
      }
    };

  const addSupplierTransaction = async (data) => {
    try {
      const res = await api.post("/supplier-transactions", data);

      toast.success("Supplier transaction added");

      return res.data.transaction || res.data;
    } catch (err) {
      toast.error("Failed to add supplier transaction");
      throw err;
    }
  };

  const deleteSupplierTransaction = async (id) => {
    try {
      await api.delete(`/supplier-transactions/${id}`);
      toast.success("Supplier transaction deleted");
    } catch {
      toast.error("Failed to delete supplier transaction");
    }
  };


  const fetchSuppliers = async (page = 1, search = "") => {
    try {
      const res = await api.get(
        `/supplier?page=${page}&limit=5&search=${search}`
      );

      setSuppliers(res.data.suppliers);

      return {
        totalPages: res.data.totalPages,
        currentPage: res.data.currentPage,
      };

    } catch {
      toast.error("Failed to load suppliers");
    }
  };

  const addSupplier = async (data) => {
    try {
      const res = await api.post("/supplier", {
    name: data.name,
    phone: data.phone,
    email: data.email,
      address: data.address,

  });

      setSuppliers((prev) => [
        res.data.supplier,
        ...prev,
      ]);

      toast.success("Supplier added");
    } catch {
      toast.error("Failed to add supplier");
    }
  };





  const updateSupplier = async (id, data) => {
    try {
      const res = await api.put(`/supplier/${id}`, data);

      setSuppliers((prev) =>
        prev.map((s) =>
          s._id === id ? (res.data.supplier || res.data) : s
        )
      );

      toast.success("Supplier updated");
    } catch {
      toast.error("Failed to update supplier");
    }
  };


  const deleteSupplier = async (id) => {
    try {
      await api.delete(`/supplier/${id}`);

      setSuppliers((prev) =>
        prev.filter((s) => s._id !== id)
      );

      toast.success("Supplier deleted");
    } catch {
      toast.error("Failed to delete supplier");
    }
  };




    const fetchTransactions = async () => {
      try {
        const res = await api.get("/transactions");
        setTransactions(res.data.transactions || res.data);
      } catch {
        toast.error("Failed to load transactions");
      }
    };

    const addTransaction = async (data) => {
      try {
      const res = await api.post("/transactions", {
        customerId: data.customerId,
        type: data.type,
        amount: data.amount,
        description: data.description,
        category: data.category,
        paymentMode: data.paymentMode,
      });

      toast.success("Customer transaction added");

      return res.data.transaction || res.data;
    } catch (err) {
      toast.error("Failed to add customer transaction");
      throw err;
    }
  };

    const deleteTransaction = async (id) => {
      try {
      await api.delete(`/transactions/${id}`);
      toast.success("Customer transaction deleted");
    } catch (err) {
      toast.error("Failed to delete customer transaction");
      throw err;
    }
  };
    
    const getCustomerBalance = (customerId) => {
      return transactions
        .filter((t) => t.customerId === customerId)
        .reduce(
          (sum, t) =>
            t.type === "credit"
              ? sum + Number(t.amount)
              : sum - Number(t.amount),
          0
        );
    };

  const getDashboardStats = () => {
    const totalCredit = transactions.reduce(
      (sum, t) =>
        t.type === "credit" ? sum + Number(t.amount) : sum,
      0
    );

    const totalDebit = transactions.reduce(
      (sum, t) =>
        t.type === "debit" ? sum + Number(t.amount) : sum,
      0
    );

    return {
      totalCustomers: totalCustomers,
      totalCredit,
      totalDebit,
      netBalance: totalCredit - totalDebit,
    };
  };

    useEffect(() => {
      if (user) {
        fetchCustomers();
        fetchSuppliers();    
        fetchTransactions();
      }
    }, [user]);

    return (
      <MockBackendContext.Provider
        value={{
          user,
          isAuthenticated: !!user,
  totalCustomers,
          login,
          register,
          updateProfile,
          logout,

          customers,
          fetchCustomers,
          addCustomer,
          updateCustomer,

        suppliers,
      fetchSuppliers,
      addSupplier,
      updateSupplier,  deleteSupplier, 

          addSupplierTransaction,
  deleteSupplierTransaction,


          transactions,
          fetchTransactions,
          addTransaction,
          deleteTransaction,

          getCustomerBalance,
          getDashboardStats,
        }}
      >
        {children}
      </MockBackendContext.Provider>
    );
  };

  export const useMockBackend = () => useContext(MockBackendContext);
