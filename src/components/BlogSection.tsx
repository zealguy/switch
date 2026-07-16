import React, { useState } from 'react';
import { BlogPost } from '../types';
import { Clock, User, ChevronRight, BookOpen, ChevronLeft } from 'lucide-react';

interface BlogSectionProps {
  blogs: BlogPost[];
}

export default function BlogSection({ blogs }: BlogSectionProps) {
  const [selectedPost, setSelectedPost] = useState<BlogPost | null>(null);

  return (
    <div className="py-16 bg-white px-4 sm:px-6 lg:px-8 border-t border-gray-100" id="blog-section">
      <div className="max-w-7xl mx-auto">
        
        {selectedPost ? (
          /* SINGLE BLOG DETAILED VIEW */
          <div className="max-w-3xl mx-auto space-y-6">
            
            {/* Go back trigger */}
            <button
              onClick={() => setSelectedPost(null)}
              className="flex items-center space-x-1.5 text-xs font-bold text-[#FF6B00] hover:underline cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back to Tech Articles</span>
            </button>

            {/* Post Metadata */}
            <div className="space-y-3">
              <span className="bg-[#FF6B00]/10 text-[#FF6B00] text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                {selectedPost.category}
              </span>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-gray-950 tracking-tight leading-tight">
                {selectedPost.title}
              </h2>
              
              <div className="flex items-center space-x-4 text-xs text-gray-500 font-sans border-b border-gray-100 pb-4">
                <div className="flex items-center space-x-1">
                  <User className="w-3.5 h-3.5" />
                  <span className="font-semibold text-gray-800">{selectedPost.author}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{selectedPost.date} • {selectedPost.readTime}</span>
                </div>
              </div>
            </div>

            {/* Cover image */}
            <div className="w-full aspect-video rounded-2xl overflow-hidden bg-gray-100">
              <img src={selectedPost.image} alt={selectedPost.title} className="w-full h-full object-cover" />
            </div>

            {/* Article body */}
            <div className="text-sm text-gray-700 leading-relaxed font-sans space-y-4 whitespace-pre-wrap">
              {selectedPost.content}
            </div>

            {/* Bottom Call to Action */}
            <div className="p-5 rounded-2xl bg-gray-50 border border-gray-100 text-center space-y-3 mt-8">
              <p className="text-xs font-bold text-gray-800">Need expert device repairs or a smartphone diagnostics check in Accra?</p>
              <button
                onClick={() => {
                  setSelectedPost(null);
                  const repairsSection = document.getElementById('repairs-section');
                  repairsSection?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="bg-[#FF6B00] hover:bg-[#E05E00] text-white text-xs font-bold px-6 py-2.5 rounded-xl shadow-md transition-colors"
              >
                Book a SwiftCom Priority Repair Slot
              </button>
            </div>

          </div>
        ) : (
          /* BLOG DIRECTORY DIRECT LISTING */
          <div className="space-y-12">
            
            {/* Title and SEO Subtext */}
            <div className="text-center max-w-3xl mx-auto space-y-2">
              <span className="text-[#FF6B00] text-xs font-mono font-bold tracking-widest uppercase flex items-center justify-center space-x-1.5">
                <BookOpen className="w-3.5 h-3.5" />
                <span>SwiftCom Tech Insights & Guides</span>
              </span>
              <h2 className="text-3xl font-display font-extrabold text-gray-950 tracking-tight">Accra Smartphone & Repair Blog</h2>
              <p className="text-xs sm:text-sm text-gray-500 font-sans max-w-lg mx-auto">
                Read our latest expert buying guides, smartphone diagnostic checks, laptop maintenance routines, and local tech news in Ghana.
              </p>
            </div>

            {/* Blog Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
              {blogs.map((post) => (
                <div 
                  key={post.id}
                  className="group flex flex-col justify-between bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg hover:border-gray-200 transition-all"
                >
                  
                  {/* Card Header: Image */}
                  <div className="w-full aspect-video overflow-hidden bg-gray-50">
                    <img 
                      src={post.image} 
                      alt={post.title} 
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500" 
                    />
                  </div>

                  {/* Card Body */}
                  <div className="p-5 sm:p-6 space-y-3 flex-1 flex flex-col justify-between">
                    
                    <div className="space-y-2">
                      <span className="bg-orange-50 text-[#FF6B00] text-[9px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider">
                        {post.category}
                      </span>
                      <h3 className="font-display font-bold text-base sm:text-lg text-gray-950 hover:text-[#FF6B00] transition-colors leading-snug">
                        {post.title}
                      </h3>
                      <p className="text-xs text-gray-500 line-clamp-3 leading-relaxed font-sans">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-4 border-t border-gray-100 text-[11px] text-gray-400 font-sans">
                      <span className="font-bold text-gray-700">{post.author}</span>
                      <button
                        onClick={() => setSelectedPost(post)}
                        className="flex items-center space-x-1 font-bold text-[#FF6B00] hover:underline cursor-pointer"
                      >
                        <span>Read Article</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                  </div>

                </div>
              ))}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
