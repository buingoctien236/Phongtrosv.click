import React, { createContext, useContext, useState, ReactNode } from "react";
import axios from "axios";
import api from "../BaseUrl";

export interface Post {
  Id: number;
  Name: string;
  City: string;
  District: string;
  Specific: string;
  Location: string;
  Price?: number;
  Area?: number;
  Description: string;
  Tags?: string[];
  Images?: string[]; 
  Status?: "Pending" | "Approved" | "Denied";
  CreatedAt?: string;
  UpdatedAt?: string;
  UserId?: number;
}

// Filter params cho fetchFilteredPosts nếu cần
type FilterParams = {
  city?: string;
  district?: string;
  sortBy?: "price" | "newest";
  minPrice?: number;
  maxPrice?: number;
  minArea?: number;
  maxArea?: number;
};

interface DataContextType {
  approvedPosts: Post[];
  fetchApprovedPosts: () => Promise<void>;
  fetchFilteredPosts: (params: FilterParams) => Promise<Post[]>;

  adminPosts: Post[];
  fetchAdminPosts: () => Promise<void>;
  updatePost: (id: number, action: "Approve" | "Reject") => Promise<void>;
  deletePost: (id: number) => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [approvedPosts, setApprovedPosts] = useState<Post[]>([]);
  const [adminPosts, setAdminPosts] = useState<Post[]>([]);
  const token = localStorage.getItem("token");

  // ================= User/Home =================
  const fetchApprovedPosts = async () => {
    try {
      const response = await axios.get<Post[]>(`${api.defaults.baseURL}/Post/approved`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setApprovedPosts(response.data);
    } catch (err) {
      console.error("Fetch approved posts failed:", err);
    }
  };

  const fetchFilteredPosts = async (params: FilterParams) => {
    try {
      const response = await axios.get<Post[]>(`${api.defaults.baseURL}/Post/approved/filter`, {
        params,
        headers: { Authorization: `Bearer ${token}` },
      });
      setApprovedPosts(response.data);
      return response.data;
    } catch (err) {
      console.error("Fetch filtered posts failed:", err);
      return [];
    }
  };

  // ================= Admin =================
  const fetchAdminPosts = async () => {
    try {
      const response = await axios.get<Post[]>(`${api.defaults.baseURL}/Post`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAdminPosts(response.data);
    } catch (err) {
      console.error("Fetch admin posts failed:", err);
    }
  };

  const updatePost = async (id: number, action: "Approve" | "Reject") => {
    try {
      await axios.put(
        `${api.defaults.baseURL}/Post/${id}/status`,
        { status: action === "Approve" ? "Approved" : "Denied" },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setAdminPosts(prev =>
        prev.map(p => (p.Id === id ? { ...p, Status: action === "Approve" ? "Approved" : "Denied" } : p))
      );
    } catch (err) {
      console.error(`${action} post failed:`, err);
    }
  };

  const deletePost = async (id: number) => {
    try {
      await axios.delete(`${api.defaults.baseURL}/Post/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAdminPosts(prev => prev.filter(p => p.Id !== id));
    } catch (err) {
      console.error("Delete post failed:", err);
    }
  };

  return (
    <DataContext.Provider
      value={{
        approvedPosts,
        fetchApprovedPosts,
        fetchFilteredPosts,
        adminPosts,
        fetchAdminPosts,
        updatePost,
        deletePost,
      }}
    >
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const context = useContext(DataContext);
  if (!context) throw new Error("useData must be used within a DataProvider");
  return context;
};
