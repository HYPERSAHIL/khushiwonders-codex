import { motion } from "framer-motion";
import { Instagram, ExternalLink, Heart } from "lucide-react";
import { useState } from "react";
import gallery1 from "@/assets/gallery-1.jpg";
import gallery2 from "@/assets/gallery-2.jpg";
import gallery3 from "@/assets/gallery-3.jpg";
import gallery4 from "@/assets/gallery-4.jpg";
import gallery5 from "@/assets/gallery-5.jpg";

const GallerySection = () => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  const images = [
    {
      src: gallery1,
      caption: "Nature... Tera mera rista hai kaisa 🫂🌸",
      link: "https://www.instagram.com/p/DPY--lEDJdI/",
    },
    {
      src: gallery2,
      caption: "Ghats of Varanasi — Spirituality & Divine Nature",
      link: "https://www.instagram.com/p/DPYh1EcEl6Q/",
    },
    {
      src: gallery3,
      caption: "Sky Photography — Views for days 🌧️",
      link: "https://www.instagram.com/p/DPYhjhnkszh/",
    },
    {
      src: gallery4,
      caption: "Nature feeds my soul — Creating memories ❤️",
      link: "https://www.instagram.com/p/DPYV2CFjv1L/",
    },
    {
      src: gallery5,
      caption: "In the silence between day and night, I found my own light",
      link: "https://www.instagram.com/p/DPX5sSSiBR_/",
    },
  ];

  // Masonry-style sizes for visual interest
  const sizeClasses = [
    "md:col-span-2 md:row-span-2",
    "md:col-span-1 md:row-span-1",
    "md:col-span-1 md:row-span-1",
    "md:col-span-1 md:row-span-2",
    "md:col-span-2 md:row-span-1",
  ];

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

        {/* Masonry Gallery Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 auto-rows-[280px] gap-4">
          {images.map((image, index) => (
            <motion.a
              key={index}
              href={image.link}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              className={`group relative overflow-hidden rounded-2xl cursor-pointer ${sizeClasses[index]}`}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {/* Image */}
              <img
                src={image.src}
                alt={image.caption}
                className="w-full h-full object-cover transition-all duration-700 group-hover:scale-110 group-hover:brightness-75"
              />

              {/* Gradient Overlay - always subtle, stronger on hover */}
              <div className="absolute inset-0 bg-gradient-to-t from-foreground/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

              {/* Instagram icon - top right */}
              <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
                <div className="w-9 h-9 rounded-full bg-background/20 backdrop-blur-sm flex items-center justify-center border border-background/30">
                  <Instagram className="w-4 h-4 text-background" />
                </div>
              </div>

              {/* Caption - bottom */}
              <div className="absolute bottom-0 left-0 right-0 p-5 opacity-0 group-hover:opacity-100 transition-all duration-500 translate-y-4 group-hover:translate-y-0">
                <p className="text-background font-body text-sm leading-relaxed line-clamp-2 drop-shadow-lg">
                  {image.caption}
                </p>
                <div className="flex items-center gap-2 mt-2 text-background/70">
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span className="text-xs font-body">View on Instagram</span>
                </div>
              </div>

              {/* Like animation on hover */}
              <motion.div
                className="absolute inset-0 flex items-center justify-center pointer-events-none"
                initial={false}
                animate={hoveredIndex === index ? { scale: [0, 1.2, 1], opacity: [0, 1, 0] } : {}}
                transition={{ duration: 0.6 }}
              >
                <Heart className="w-12 h-12 text-background fill-background drop-shadow-lg" />
              </motion.div>
            </motion.a>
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
