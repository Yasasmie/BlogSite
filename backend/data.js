// data.js
export const categories = ["Technology", "Lifestyle", "Travel"];

// Initial demo blog shown when no saved data exists
export const initialBlogs = [
  {
    id: 1,
    title: "Welcome to the Blog",
    content: "This is the first post.",
    category: "Technology",
    imageUrl: "/uploads/placeholder.jpg",
    createdAt: new Date().toISOString(),
  },
];

// This array will be populated/overwritten by server.js on startup
export let blogs = [...initialBlogs];

// Simple in-memory admin user
export const ADMIN = {
  email: "admin@example.com",
  password: "admin123",
};
