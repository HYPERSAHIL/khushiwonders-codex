import { motion } from "framer-motion";
import { Instagram } from "lucide-react";
import { useEffect } from "react";

const GallerySection = () => {
  const instagramPosts = [
    "DPY--lEDJdI",
    "DPYh1EcEl6Q", 
    "DPYhjhnkszh",
    "DPYnLGtjJJN",
    "DPYV2CFjv1L",
    "DPX5sSSiBR_",
  ];

  useEffect(() => {
    // Load Instagram embed script
    const script = document.createElement("script");
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;
    document.body.appendChild(script);

    // Process embeds when script loads
    script.onload = () => {
      if ((window as any).instgrm) {
        (window as any).instgrm.Embeds.process();
      }
    };

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  return (
    <section id="gallery" className="py-24 md:py-32 nature-gradient relative">
      <div className="container mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <p className="text-sm tracking-[0.3em] uppercase text-primary mb-4 font-body">
            My Visual Journey
          </p>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-heading font-semibold mb-6">
            Instagram Gallery
          </h2>
          <p className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
            Moments captured through my lens, shared with love
          </p>
        </motion.div>

        {/* Instagram Embeds Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {instagramPosts.map((postId, index) => (
            <motion.div
              key={postId}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="flex justify-center"
            >
              <blockquote
                className="instagram-media"
                data-instgrm-captioned
                data-instgrm-permalink={`https://www.instagram.com/p/${postId}/`}
                data-instgrm-version="14"
                style={{
                  background: "#FFF",
                  border: "0",
                  borderRadius: "12px",
                  boxShadow: "0 0 1px 0 rgba(0,0,0,0.5), 0 1px 10px 0 rgba(0,0,0,0.15)",
                  margin: "1px",
                  maxWidth: "540px",
                  minWidth: "326px",
                  padding: "0",
                  width: "100%",
                }}
              >
                <div style={{ padding: "16px" }}>
                  <a
                    href={`https://www.instagram.com/p/${postId}/`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline font-body"
                  >
                    View this post on Instagram
                  </a>
                </div>
              </blockquote>
            </motion.div>
          ))}
        </div>

        {/* Follow CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="text-center mt-16"
        >
          <a
            href="https://www.instagram.com/khushiwonders/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-3 px-8 py-4 bg-primary text-primary-foreground rounded-full font-body font-medium hover:bg-primary/90 transition-all duration-300 shadow-md hover:shadow-lg"
          >
            <Instagram className="w-5 h-5" />
            Follow @khushiwonders
          </a>
        </motion.div>
      </div>
    </section>
  );
};

export default GallerySection;
