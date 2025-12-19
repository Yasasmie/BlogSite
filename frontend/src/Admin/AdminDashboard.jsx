// AdminDashboard.jsx
import { useEffect, useState } from "react";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function AdminDashboard({ onLogout }) {
  const [categories, setCategories] = useState([]);
  const [blogs, setBlogs] = useState([]);
  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "",
    imageFile: null,
  });
  const [editingId, setEditingId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("adminToken");
    return { Authorization: `Bearer ${token}` };
  };

  const fetchData = async () => {
    try {
      const catRes = await fetch(`${API_BASE_URL}/api/categories`);
      const cats = await catRes.json();
      setCategories(cats);

      const blogRes = await fetch(`${API_BASE_URL}/api/blogs`, {
        headers: getAuthHeaders(),
      });
      const data = await blogRes.json();
      setBlogs(data);

      if (!form.category && cats.length) {
        setForm((f) => ({ ...f, category: cats[0] }));
      }
    } catch (e) {
      console.error("Dashboard fetch error:", e);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "imageFile") {
      setForm((f) => ({ ...f, imageFile: files[0] }));
    } else {
      setForm((f) => ({ ...f, [name]: value }));
    }
  };

  const resetForm = (keepCategory = true) => {
    setForm((f) => ({
      title: "",
      content: "",
      category: keepCategory ? f.category : "",
      imageFile: null,
    }));
    setEditingId(null);
    const input = document.getElementById("image-upload-input");
    if (input) input.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError("");
    setSuccess("");

    const formData = new FormData();
    formData.append("title", form.title);
    formData.append("content", form.content);
    formData.append("category", form.category);

    if (form.imageFile) {
      formData.append("image", form.imageFile);
    } else if (!editingId) {
      setError("Please select an image file.");
      setIsSubmitting(false);
      return;
    }

    try {
      const isEdit = Boolean(editingId);
      const url = isEdit
        ? `${API_BASE_URL}/api/blogs/${editingId}`
        : `${API_BASE_URL}/api/blogs`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          Authorization: getAuthHeaders().Authorization,
        },
        body: formData,
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to save blog post.");
      }

      await fetchData();
      resetForm();
      setSuccess(
        isEdit
          ? "Blog updated successfully!"
          : "Blog published successfully! 🎉"
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditClick = (blog) => {
    setEditingId(blog.id);
    setForm({
      title: blog.title,
      content: blog.content,
      category: blog.category,
      imageFile: null,
    });
    const input = document.getElementById("image-upload-input");
    if (input) input.value = "";
    setSuccess("");
    setError("");
  };

  const handleDeleteClick = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this blog?"
    );
    if (!confirmed) return;

    try {
      const res = await fetch(`${API_BASE_URL}/api/blogs/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders(),
      });

      if (!res.ok && res.status !== 204) {
        const data = await res.json();
        throw new Error(data.message || "Failed to delete blog.");
      }

      await fetchData();
      if (editingId === id) {
        resetForm(false);
      }
      setSuccess("Blog deleted successfully.");
    } catch (err) {
      setError(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    onLogout();
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-gray-900 text-white p-6 space-y-8 flex-shrink-0 shadow-2xl">
        <div className="border-b border-gray-700 pb-4">
          <h2 className="text-2xl font-extrabold text-blue-400">
            Content Manager
          </h2>
          <p className="text-sm text-gray-400">Welcome, Admin</p>
        </div>

        <div>
          <h3 className="font-bold text-lg text-gray-200 mb-3">
            Categories
          </h3>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => (
              <li
                key={c}
                className="px-3 py-1.5 rounded-md bg-gray-800 hover:bg-gray-700 transition duration-150 cursor-default flex justify-between items-center"
              >
                {c}
                <span className="text-xs text-gray-400 ml-2">
                  ({blogs.filter((b) => b.category === c).length})
                </span>
              </li>
            ))}
          </ul>
        </div>

        <button
          onClick={handleLogout}
          className="w-full text-center bg-red-600 text-white font-semibold py-2 rounded-lg hover:bg-red-700 transition duration-150"
        >
          👋 Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-8 lg:p-12 space-y-10">
        <h1 className="text-4xl font-bold text-gray-900 border-b pb-4">
          Admin Dashboard
        </h1>

        {/* Add / Edit Blog Section */}
        <section className="bg-white rounded-xl shadow-2xl p-8 border-l-4 border-blue-500">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900">
              {editingId ? "✏️ Edit Post" : "➕ Publish a New Post"}
            </h3>
            {editingId && (
              <button
                type="button"
                onClick={() => resetForm()}
                className="text-sm text-gray-600 underline"
              >
                Cancel edit
              </button>
            )}
          </div>

          {success && (
            <div
              className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4"
              role="alert"
            >
              <p className="font-bold">Success</p>
              <p>{success}</p>
            </div>
          )}
          {error && (
            <div
              className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4"
              role="alert"
            >
              <p className="font-bold">Error</p>
              <p>{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Post Title
              </label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                disabled={isSubmitting}
              />
            </div>

            {/* Featured Image */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                {editingId ? "Change Image (optional)" : "Featured Image"}
              </label>
              <input
                id="image-upload-input"
                name="imageFile"
                type="file"
                accept="image/*"
                onChange={handleChange}
                className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                disabled={isSubmitting}
              />
              {form.imageFile && (
                <p className="mt-2 text-sm text-gray-500">
                  Selected: {form.imageFile.name}
                </p>
              )}
            </div>

            {/* Category */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Category
              </label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                disabled={isSubmitting}
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Content
              </label>
              <textarea
                name="content"
                value={form.content}
                onChange={handleChange}
                className="w-full border border-gray-300 rounded-lg px-4 py-2.5 h-40 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                required
                disabled={isSubmitting}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className={`text-lg font-semibold px-6 py-2 rounded-lg transition duration-200 ${
                isSubmitting
                  ? "bg-blue-400 cursor-not-allowed"
                  : "bg-blue-600 text-white hover:bg-blue-700 shadow-md"
              }`}
              disabled={isSubmitting}
            >
              {isSubmitting
                ? editingId
                  ? "Updating..."
                  : "Publishing..."
                : editingId
                ? "💾 Save Changes"
                : "🚀 Publish Post"}
            </button>
          </form>
        </section>

        {/* All Blogs Section */}
        <section className="bg-white rounded-xl shadow-2xl p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-6">
            📰 Existing Blogs ({blogs.length})
          </h3>
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
            {blogs
              .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
              .map((b) => (
                <div
                  key={b.id}
                  className="border-b border-gray-200 pb-4 last:border-b-0 hover:bg-gray-50 p-3 rounded-lg transition duration-100"
                >
                  <div className="flex justify-between items-start mb-1">
                    <div>
                      <h4 className="font-bold text-lg text-gray-800">
                        {b.title}
                      </h4>
                      <p className="text-sm text-gray-500">
                        {new Date(b.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="text-xs px-3 py-1 bg-gray-200 text-gray-700 rounded-full font-medium ml-4 flex-shrink-0">
                      {b.category}
                    </span>
                  </div>

                  {b.imageUrl && (
                    <img
                      src={`${API_BASE_URL}${b.imageUrl}`}
                      alt={b.title}
                      className="w-24 h-16 object-cover rounded-md mb-2"
                    />
                  )}

                  <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                    {b.content}
                  </p>

                  <div className="flex gap-3">
                    <button
                      onClick={() => handleEditClick(b)}
                      className="px-3 py-1 text-xs font-semibold rounded-md bg-yellow-400 text-gray-900 hover:bg-yellow-500"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(b.id)}
                      className="px-3 py-1 text-xs font-semibold rounded-md bg-red-500 text-white hover:bg-red-600"
                    >
                      🗑 Delete
                    </button>
                  </div>
                </div>
              ))}
          </div>
          {blogs.length === 0 && (
            <p className="text-gray-500 text-center py-5">
              No blog posts published yet.
            </p>
          )}
        </section>
      </main>
    </div>
  );
}
