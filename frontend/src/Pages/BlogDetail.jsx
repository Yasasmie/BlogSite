import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function BlogDetail() {
  const { id } = useParams(); // Gets the ID from the URL
  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/api/blogs/${id}`);
        const data = await res.json();
        setBlog(data);
      } catch (err) { console.error(err); }
      finally { setLoading(false); }
    };
    fetchBlog();
    window.scrollTo(0, 0);
  }, [id]);

  if (loading) return <div className="h-screen flex items-center justify-center font-bold">පූරණය වෙමින් පවතී...</div>;
  if (!blog) return <div className="text-center py-20 font-bold">පුවත සොයාගත නොහැක.</div>;

  return (
    <div className="min-h-screen bg-white font-sans">
      <div className="max-w-4xl mx-auto px-4 py-12">
        <Link to="/" className="text-emerald-600 font-bold flex items-center mb-8 hover:underline">
          ← ආපසු මුල් පිටුවට
        </Link>

        <img 
          src={`${API_BASE_URL}${blog.imageUrl}`} 
          className="w-full h-[450px] object-cover rounded-[2rem] shadow-2xl mb-10" 
          alt={blog.title} 
        />

        <div className="space-y-6">
          <span className="bg-emerald-100 text-emerald-800 px-4 py-1 rounded-full text-xs font-black uppercase">
            {blog.category}
          </span>
          
          <h1 className="text-4xl md:text-5xl font-black text-slate-900 leading-tight">
            {blog.title}
          </h1>

          <div className="flex items-center text-slate-400 text-sm font-bold border-b pb-6">
            <span>📅 {new Date(blog.createdAt).toLocaleDateString()}</span>
            <span className="mx-4">|</span>
            <span>✍️ By Admin</span>
          </div>

          <div className="text-slate-700 text-lg leading-relaxed whitespace-pre-wrap pt-4">
            {blog.content}
          </div>
        </div>
      </div>
    </div>
  );
}