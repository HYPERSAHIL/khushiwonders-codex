import { motion } from "framer-motion";
import { Camera, Leaf, MapPin } from "lucide-react";
import aboutImg from "@/assets/about-photo.png";
import { staggerContainer, fadeLeft, fadeRight, fadeUp, bounceIn, springUp, viewportOnce } from "@/lib/animations";

const AboutSection = () => {
  const features = [
    { icon: Leaf, label: "Nature" },
    { icon: Camera, label: "Photography" },
    { icon: MapPin, label: "Varanasi" },
  ];

  return (
    <section id="about" className="py-24 md:py-32 bg-background relative overflow-hidden">
      {/* Animated background decoration */}
      <motion.div
        animate={{ x: [0, 30, 0], opacity: [0.15, 0.25, 0.15] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-sage/20 to-transparent"
      />

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid lg:grid-cols-2 gap-16 items-center"
        >
          {/* Text content */}
          <motion.div variants={fadeLeft}>
            <motion.p variants={fadeUp} className="text-sm tracking-[0.3em] uppercase text-primary mb-4 font-body">
              Get to know me
            </motion.p>
            <motion.h2 variants={springUp} className="text-4xl md:text-5xl lg:text-6xl font-heading font-semibold mb-8">
              About Me
            </motion.h2>
            <motion.div variants={fadeUp} className="space-y-6 text-muted-foreground font-body leading-relaxed">
              <p className="text-lg">
                I'm a nature enthusiast and photography lover based in the spiritual city of Varanasi.
                Through my lens, I capture the essence of nature, spirituality, and the simple joys of life.
              </p>
              <p className="text-lg">
                My journey is about finding beauty in everyday moments and sharing that perspective with the world.
                Whether it's the serene ghats of Varanasi or the ever-changing moods of the sky,
                I believe every moment has a story to tell.
              </p>
            </motion.div>

            {/* Feature tags */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={viewportOnce}
              className="flex flex-wrap gap-4 mt-10"
            >
              {features.map((feature) => (
                <motion.div
                  key={feature.label}
                  variants={bounceIn}
                  whileHover={{ y: -4, scale: 1.05, boxShadow: "0 12px 30px rgba(139, 90, 43, 0.15)" }}
                  className="flex items-center gap-3 px-5 py-3 glass-card rounded-full cursor-default"
                >
                  <motion.div
                    whileHover={{ rotate: 360 }}
                    transition={{ duration: 0.5 }}
                  >
                    <feature.icon className="w-5 h-5 text-primary" />
                  </motion.div>
                  <span className="font-body font-medium">{feature.label}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Image */}
          <motion.div variants={fadeRight} className="relative">
            <div className="relative group">
              <motion.div
                animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.5, 0.3] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -inset-6 bg-gradient-to-br from-terracotta/20 to-sage/30 rounded-3xl blur-2xl"
              />
              <motion.img
                src={aboutImg}
                alt="Khushi at Varanasi Ghats"
                loading="lazy"
                decoding="async"
                className="relative w-full rounded-3xl shadow-xl object-cover aspect-[4/5]"
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.4 }}
              />
            </div>

            {/* Floating card */}
            <motion.div
              variants={bounceIn}
              whileHover={{ y: -5, rotate: -1 }}
              className="absolute -bottom-8 -left-8 glass-card rounded-2xl p-6 max-w-xs"
            >
              <p className="font-heading text-2xl italic text-foreground">
                "Finding beauty in everyday moments"
              </p>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};

export default AboutSection;
