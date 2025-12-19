import { useEffect, useState } from "react";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export default function PublicSite() {
  const [categories, setCategories] = useState([]);
  const [activeCat, setActiveCat] = useState("");
  const [blogs, setBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // New State for Modal
  const [selectedBlog, setSelectedBlog] = useState(null);

  const loadCategories = async () => {
    try {
      const res = await fetch(`${API_BASE_URL}/api/categories`);
      const data = await res.json();
      setCategories(data);
    } catch (error) {
      console.error("Failed to load categories:", error);
    }
  };

  const loadBlogs = async (category) => {
    setIsLoading(true);
    try {
      const url = category
        ? `${API_BASE_URL}/api/blogs?category=${encodeURIComponent(category)}`
        : `${API_BASE_URL}/api/blogs`;
      const res = await fetch(url);
      const data = await res.json();

      const now = new Date();
      const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

      const recentBlogs = data.filter((b) => {
        const created = new Date(b.createdAt);
        return created >= sevenDaysAgo && created <= now;
      });

      setBlogs(
        recentBlogs.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      );
    } catch (error) {
      console.error("Failed to load blogs:", error);
      setBlogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);
  
  useEffect(() => {
    loadBlogs(activeCat);
  }, [activeCat]);

  // Content Organization
  const leadStory = blogs[0];
  const hotNews = blogs.slice(1, 4);
  const otherStories = blogs.slice(4);

  return (
    <div className={`min-h-screen bg-slate-50 text-slate-900 font-sans ${selectedBlog ? "overflow-hidden" : ""}`}>
      
      {/* --- 1. BLOG DETAILS MODAL --- */}
      {selectedBlog && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/80 backdrop-blur-sm transition-opacity"
            onClick={() => setSelectedBlog(null)}
          ></div>

          {/* Modal Content */}
          <div className="relative bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl animate-in fade-in zoom-in duration-300">
            {/* Close Button */}
            <button 
              onClick={() => setSelectedBlog(null)}
              className="absolute top-4 right-4 z-10 bg-white/80 hover:bg-white p-2 rounded-full shadow-md text-slate-800 transition-transform hover:rotate-90"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Featured Image */}
            <div className="w-full h-64 md:h-96 relative">
              <img 
                src={selectedBlog.imageUrl ? `${API_BASE_URL}${selectedBlog.imageUrl}` : "https://via.placeholder.com/800x400"} 
                className="w-full h-full object-cover"
                alt="Feature"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent"></div>
            </div>

            {/* Content Container */}
            <div className="px-6 md:px-12 pb-12 -mt-10 relative">
              <span className="bg-emerald-600 text-white text-[10px] px-3 py-1 rounded-full font-black uppercase tracking-widest shadow-lg">
                {selectedBlog.category}
              </span>
              
              <h1 className="text-2xl md:text-4xl font-black text-slate-900 mt-4 leading-tight">
                {selectedBlog.title}
              </h1>

              <div className="flex items-center space-x-4 mt-4 mb-8 text-xs font-bold text-slate-400 border-b border-slate-100 pb-4">
                <span className="flex items-center">🕒 {new Date(selectedBlog.createdAt).toLocaleDateString()}</span>
                <span className="flex items-center">✍️ By Admin</span>
              </div>

              <div className="text-slate-700 leading-relaxed space-y-4 whitespace-pre-wrap">
                {selectedBlog.content}
              </div>
              
              <div className="mt-12 pt-6 border-t border-slate-100 flex justify-end">
                <button 
                  onClick={() => setSelectedBlog(null)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2 px-8 rounded-xl shadow-lg transition-all"
                >
                  Close Reading
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- 2. TOP HEADER --- */}
      <header className="bg-white border-b-4 border-emerald-600 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center space-x-3">
            <div className="bg-emerald-600 text-white p-2 rounded-lg rotate-3 shadow-md">
              <span className="font-black text-2xl tracking-tighter uppercase">KL</span>
            </div>
            <div>
              <h1 className="text-emerald-800 font-black text-3xl italic tracking-tight leading-none">
                කෑගලු <span className="text-slate-700">ලංකා</span>
              </h1>
              <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest mt-1">
                The Green Pulse of Kegalle
              </p>
            </div>
          </div>
          <div className="hidden md:block text-right">
            <div className="text-sm font-bold text-slate-500 uppercase tracking-tight">
              {new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
            </div>
          </div>
        </div>
      </header>

      {/* --- 3. NAVIGATION --- */}
      <nav className="bg-emerald-900 text-white sticky top-0 z-50 shadow-lg">
        <div className="max-w-7xl mx-auto overflow-x-auto scrollbar-hide">
          <ul className="flex items-center space-x-1 px-2 py-1 whitespace-nowrap text-xs font-bold uppercase">
            <li>
              <button
                onClick={() => setActiveCat("")}
                className={`px-4 py-3 hover:bg-emerald-700 transition-all ${activeCat === "" ? "bg-emerald-600" : ""}`}
              >
                ප්‍රධාන පුවත්
              </button>
            </li>
            {categories.map((c) => (
              <li key={c}>
                <button
                  onClick={() => setActiveCat(c)}
                  className={`px-4 py-3 hover:bg-emerald-700 transition-all ${activeCat === c ? "bg-emerald-600" : ""}`}
                >
                  {c}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </nav>

      {/* --- 4. MAIN CONTENT --- */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-40">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mb-4"></div>
            <p className="text-emerald-800 font-bold">පුවත් යාවත්කාලීන වෙමින් පවතී...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            {/* LEFT COLUMN */}
            <div className="lg:col-span-4 space-y-10">
              <section>
                <div className="flex items-center space-x-2 mb-4">
                  <span className="h-4 w-1 bg-emerald-600 rounded-full"></span>
                  <h2 className="text-emerald-900 font-black uppercase text-sm tracking-wider">Lead Story</h2>
                </div>
                {leadStory && (
                  <div 
                    onClick={() => setSelectedBlog(leadStory)}
                    className="group cursor-pointer bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-slate-100"
                  >
                    <img
                      src={leadStory.imageUrl ? `${API_BASE_URL}${leadStory.imageUrl}` : "https://via.placeholder.com/400x250"}
                      className="w-full h-56 object-cover group-hover:scale-105 transition-transform"
                      alt="lead"
                    />
                    <div className="p-5">
                      <h2 className="text-xl font-bold text-slate-800 group-hover:text-emerald-700 mb-3">{leadStory.title}</h2>
                      <p className="text-sm text-slate-600 line-clamp-3">{leadStory.content}</p>
                    </div>
                  </div>
                )}
              </section>

              <section>
                <div className="bg-emerald-50 border-l-4 border-emerald-600 p-3 mb-4">
                  <h2 className="text-emerald-900 font-bold uppercase text-xs tracking-widest">Latest updates</h2>
                </div>
                <div className="space-y-4">
                  {hotNews.map((news) => (
                    <div
                      key={news.id}
                      onClick={() => setSelectedBlog(news)}
                      className="flex gap-4 group cursor-pointer bg-white p-2 rounded-xl hover:bg-emerald-50 transition-colors shadow-sm"
                    >
                      <img
                        src={news.imageUrl ? `${API_BASE_URL}${news.imageUrl}` : "https://via.placeholder.com/150"}
                        className="w-24 h-20 object-cover rounded-lg group-hover:scale-110 transition-transform"
                        alt="thumb"
                      />
                      <div className="flex-1 py-1">
                        <h3 className="text-sm font-bold text-slate-800 group-hover:text-emerald-700 line-clamp-2">{news.title}</h3>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* MIDDLE COLUMN: Hero Section */}
            <div className="lg:col-span-5">
              <div 
                onClick={() => setSelectedBlog(leadStory)}
                className="relative aspect-[4/5] lg:aspect-square bg-slate-900 rounded-3xl overflow-hidden shadow-2xl group cursor-pointer"
              >
                {leadStory?.imageUrl && (
                  <img
                    src={`${API_BASE_URL}${leadStory.imageUrl}`}
                    className="absolute inset-0 w-full h-full object-cover opacity-70 group-hover:scale-105 transition-transform duration-1000"
                    alt="Main"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-emerald-950 via-transparent to-transparent"></div>
                <div className="absolute bottom-0 left-0 right-0 p-8">
                  <span className="bg-emerald-500 text-white text-[10px] px-3 py-1 rounded-full font-black uppercase mb-4 inline-block">Breaking</span>
                  <h2 className="text-white text-3xl font-extrabold leading-tight mb-4">{leadStory?.title}</h2>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-4">
                {otherStories.slice(0, 2).map((story) => (
                  <div key={story.id} onClick={() => setSelectedBlog(story)} className="group cursor-pointer">
                    <div className="relative h-32 rounded-2xl overflow-hidden mb-2">
                      <img src={`${API_BASE_URL}${story.imageUrl}`} className="w-full h-full object-cover group-hover:scale-110 transition-transform" alt="grid" />
                    </div>
                    <p className="text-xs font-bold text-slate-700 group-hover:text-emerald-600 line-clamp-2">{story.title}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* RIGHT COLUMN */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
                <h2 className="text-emerald-900 font-black text-sm uppercase tracking-widest mb-6">Old Updates</h2>
                <div className="space-y-6">
                  {otherStories.slice(2, 8).map((story) => (
                    <div key={story.id} onClick={() => setSelectedBlog(story)} className="group cursor-pointer border-b border-slate-50 pb-4 last:border-0">
                      <span className="text-emerald-600 font-black text-[10px] uppercase">{story.category}</span>
                      <h4 className="text-[13px] font-bold text-slate-800 group-hover:text-emerald-600 mt-1">{story.title}</h4>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
      
      {/* FOOTER */}
      <footer className="bg-slate-950 text-slate-400">
        {/* Newsletter Section */}
        <div className="bg-emerald-600 py-12">
          <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between">
            <div className="mb-6 md:mb-0">
              <h3 className="text-white text-2xl font-black uppercase italic tracking-tighter">
                Stay Connected
              </h3>
              <p className="text-emerald-100 text-sm">
                Get the latest news from Kegalle delivered to your inbox.
              </p>
            </div>
            <div className="flex w-full md:w-auto">
              <input
                type="email"
                placeholder="Your email address"
                className="bg-emerald-700 text-white placeholder:text-emerald-300 px-6 py-3 rounded-l-2xl outline-none border-none w-full md:w-64 focus:ring-2 ring-white/20"
              />
              <button className="bg-white text-emerald-700 font-black uppercase text-xs px-8 py-3 rounded-r-2xl hover:bg-emerald-50 transition-colors">
                Join
              </button>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 pt-20 pb-10">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-slate-800 pb-16">
            <div className="col-span-1 md:col-span-1">
              <div className="flex items-center space-x-2 mb-6">
                <div className="bg-emerald-500 text-white p-1.5 rounded-md font-black">
                  KL
                </div>
                <span className="text-white font-black text-xl italic">
                  කෑගලු ලංකා
                </span>
              </div>
              <p className="text-xs leading-loose pr-4">
                We provide reliable, high-speed regional news with a focus on
                community welfare, environmental issues, and the cultural
                heritage of Kegalle.
              </p>
            </div>

            <div>
              <h4 className="text-white font-black text-xs uppercase tracking-widest mb-8">
                Categories
              </h4>
              <ul className="text-xs space-y-4">
                {categories.slice(0, 5).map((c) => (
                  <li
                    key={c}
                    className="hover:text-emerald-500 cursor-pointer transition-colors"
                  >
                    # {c}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-white font-black text-xs uppercase tracking-widest mb-8">
                Contact
              </h4>
              <ul className="text-xs space-y-4">
                <li className="flex items-center space-x-3">
                  <span className="text-emerald-500">📍</span>
                  <span>Main St, Kegalle, Sri Lanka</span>
                </li>
                <li className="flex items-center space-x-3">
                  <span className="text-emerald-500">✉️</span>
                  <span>news@kegallelanka.lk</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-white font-black text-xs uppercase tracking-widest mb-8">
                Follow Us
              </h4>
              <div className="flex space-x-4">
                {["FB", "X", "IG", "YT"].map((social) => (
                  <div
                    key={social}
                    className="h-10 w-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-[10px] font-black hover:bg-emerald-600 hover:text-white hover:border-emerald-600 cursor-pointer transition-all duration-300"
                  >
                    {social}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="flex flex-col md:flex-row items-center justify-between pt-10 text-[10px] font-bold uppercase tracking-widest">
            <p>© 2025 Kegalle Lanka News Portal. All Rights Reserved.</p>
            <div className="flex space-x-8 mt-4 md:mt-0">
              <span className="hover:text-white cursor-pointer transition-colors">
                Privacy
              </span>
              <span className="hover:text-white cursor-pointer transition-colors">
                Terms
              </span>
              <span className="hover:text-white cursor-pointer transition-colors">
                Advertising
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}