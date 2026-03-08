import { useState } from "react";
import { motion } from "framer-motion";
import { Instagram, ExternalLink } from "lucide-react";
import gallery1 from "@/assets/gallery-1.jpg";
import gallery2 from "@/assets/gallery-2.jpg";
import gallery3 from "@/assets/gallery-3.jpg";
import gallery4 from "@/assets/gallery-4.jpg";
import gallery5 from "@/assets/gallery-5.jpg";
import Lightbox from "./Lightbox";
import { staggerContainer, fadeUp, scaleUp, viewportOnce } from "@/lib/animations";

const GallerySection = () => {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  const images = [
    { src: gallery1, caption: "Nature... Tera mera rista hai kaisa 🫂🌸", link: "https://www.instagram.com/p/DPY--lEDJdI/" },
    { src: gallery2, caption: "Ghats of Varanasi - Spirituality & Divine Nature", link: "https://www.instagram.com/p/DPYh1EcEl6Q/" },
    { src: gallery3, caption: "Sky Photography - Views for days 🌧️", link: "https://www.instagram.com/p/DPYhjhnkszh/" },
    { src: gallery4, caption: "Nature feeds my soul - Creating memories ❤️", link: "https://www.instagram.com/p/DPYV2CFjv1L/" },
    { src: gallery5, caption: "In the silence between day and night, I found my own light", link: "https://www.instagram.com/p/DPX5sSSiBR_/" },
  ];

  const openLightbox = (index: number) => {
    setCurrentImageIndex(index);
    setLightboxOpen(true);
  };

  const nextImage = () => setCurrentImageIndex((prev) => (prev + 1) % images.length);
  const prevImage = () => setCurrentImageIndex((prev) => (prev - 1 + images.length) % images.length);

  return (
    <>
      <section id="gallery" className="py-24 md:py-32 nature-gradient relative">
        <div className="container mx-auto px-6">
          {/* Header */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="text-center mb-16"
          >
            <motion.p variants={fadeUp} className="text-sm tracking-[0.3em] uppercase text-primary mb-4 font-body">
              My Visual Journey
            </motion.p>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl lg:text-6xl font-heading font-semibold mb-6">
              Instagram Gallery
            </motion.h2>
            <motion.p variants={fadeUp} className="text-muted-foreground font-body text-lg max-w-2xl mx-auto">
              Moments captured through my lens, shared with love
            </motion.p>
          </motion.div>

          {/* Gallery Grid */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {images.map((image, index) => (
              <motion.div
                key={index}
                variants={scaleUp}
                className="group relative overflow-hidden rounded-2xl aspect-square cursor-pointer"
                onClick={() => openLightbox(index)}
              >
                <img
                  src={image.src}
                  alt={image.caption}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-bark/80 via-bark/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
                  <p className="text-cream font-body text-sm leading-relaxed mb-3">{image.caption}</p>
                  <div className="flex items-center gap-2 text-cream/80">
                    <ExternalLink className="w-4 h-4" />
                    <span className="text-xs font-body">Click to view</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Follow CTA */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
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

      <Lightbox
        images={images}
        currentIndex={currentImageIndex}
        isOpen={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        onNext={nextImage}
        onPrev={prevImage}
      />
    </>
  );
};

export default GallerySection;
