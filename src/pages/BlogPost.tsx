import { useParams, Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { ArrowLeft, Calendar, Clock } from "lucide-react";
import CustomCursor from "@/components/CustomCursor";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();

  const { data: post, isLoading, error } = useQuery({
    queryKey: ["blog-post", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("site_content")
        .select("*")
        .eq("slug", slug)
        .eq("published", true)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  const formatDate = (d: string) =>
    new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

  const readTime = (body: string) => {
    const words = body?.split(/\s+/).length || 0;
    return Math.max(1, Math.ceil(words / 200));
  };

  // Simple markdown-ish rendering
  const renderBody = (text: string) => {
    return text.split("\n").map((line, i) => {
      if (line.startsWith("### ")) return <h3 key={i} className="font-heading text-xl font-semibold mt-8 mb-3">{line.slice(4)}</h3>;
      if (line.startsWith("## ")) return <h2 key={i} className="font-heading text-2xl font-semibold mt-10 mb-4">{line.slice(3)}</h2>;
      if (line.startsWith("# ")) return <h1 key={i} className="font-heading text-3xl font-semibold mt-10 mb-4">{line.slice(2)}</h1>;
      if (line.startsWith("- ")) return <li key={i} className="ml-6 list-disc">{line.slice(2)}</li>;
      if (line.startsWith("> ")) return <blockquote key={i} className="border-l-4 border-primary/30 pl-4 italic text-muted-foreground my-4">{line.slice(2)}</blockquote>;
      if (line.trim() === "") return <br key={i} />;
      // Bold and italic
      const formatted = line
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
      return <p key={i} className="mb-4 leading-relaxed" dangerouslySetInnerHTML={{ __html: formatted }} />;
    });
  };

  return (
    <>
      <CustomCursor />
      <div className="min-h-screen bg-background">
        <header className="bg-cream/90 backdrop-blur-md border-b border-border/30 sticky top-0 z-40">
          <div className="container mx-auto px-6 h-16 md:h-20 flex items-center justify-between">
            <Link to="/" className="font-heading text-xl md:text-2xl font-semibold text-foreground">
              Khushi<span className="text-primary">.</span>
            </Link>
            <Link to="/blog" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary transition-colors">
              <ArrowLeft className="w-4 h-4" /> All Posts
            </Link>
          </div>
        </header>

        {isLoading ? (
          <div className="text-center py-24">
            <div className="w-8 h-8 border-2 border-primary/30 border-t-primary rounded-full animate-spin mx-auto" />
          </div>
        ) : error || !post ? (
          <div className="text-center py-24">
            <h2 className="font-heading text-2xl font-semibold mb-2">Post not found</h2>
            <p className="text-muted-foreground mb-6">This post doesn't exist or has been unpublished.</p>
            <Link to="/blog" className="text-primary hover:underline">← Back to Blog</Link>
          </div>
        ) : (
          <article className="py-12 md:py-20">
            <div className="container mx-auto px-6 max-w-3xl">
              {post.cover_image && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="aspect-video rounded-2xl overflow-hidden mb-8"
                >
                  <img src={post.cover_image} alt={post.title} className="w-full h-full object-cover" />
                </motion.div>
              )}

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                  <span className="flex items-center gap-1"><Calendar className="w-4 h-4" />{formatDate(post.created_at)}</span>
                  <span className="flex items-center gap-1"><Clock className="w-4 h-4" />{readTime(post.body || "")} min read</span>
                </div>

                <h1 className="font-heading text-3xl md:text-4xl lg:text-5xl font-semibold text-foreground mb-6">{post.title}</h1>

                {post.excerpt && (
                  <p className="text-lg text-muted-foreground mb-8 leading-relaxed">{post.excerpt}</p>
                )}

                <div className="border-t border-border/30 pt-8 font-body text-foreground">
                  {renderBody(post.body || "")}
                </div>
              </motion.div>

              <div className="mt-16 pt-8 border-t border-border/30 text-center">
                <Link to="/blog" className="text-primary hover:underline inline-flex items-center gap-1">
                  <ArrowLeft className="w-4 h-4" /> Back to all posts
                </Link>
              </div>
            </div>
          </article>
        )}
      </div>
    </>
  );
};

export default BlogPost;
