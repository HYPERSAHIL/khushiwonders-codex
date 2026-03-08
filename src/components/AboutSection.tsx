import { motion } from "framer-motion";
import { Camera, Leaf, MapPin } from "lucide-react";
import aboutImg from "@/assets/about-photo.png";

const AboutSection = () => {
  const features = [
    { icon: Leaf, label: "Nature" },
    { icon: Camera, label: "Photography" },
    { icon: MapPin, label: "Varanasi" },
  ];

  return (
    <section id="about" className="py-24 md:py-32 bg-background relative overflow-hidden">
      {/* Decorative element */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-sage/20 to-transparent" />
      
      <div className="container mx-auto px-6 relative z-10">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Text content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <p className="text-sm tracking-[0.3em] uppercase text-primary mb-4 font-body">
              Get to know me
            </p>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-heading font-semibold mb-8">
              About Me
            </h2>
            <div className="space-y-6 text-muted-foreground font-body leading-relaxed">
              <p className="text-lg">
                I'm a nature enthusiast and photography lover based in the spiritual city of Varanasi. 
                Through my lens, I capture the essence of nature, spirituality, and the simple joys of life.
              </p>
              <p className="text-lg">
                My journey is about finding beauty in everyday moments and sharing that perspective with the world. 
                Whether it's the serene ghats of Varanasi or the ever-changing moods of the sky, 
                I believe every moment has a story to tell.
              </p>
            </div>

            {/* Feature tags */}
            <div className="flex flex-wrap gap-4 mt-10">
              {features.map((feature, index) => (
                <motion.div
                  key={feature.label}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="flex items-center gap-3 px-5 py-3 glass-card rounded-full"
                >
                  <feature.icon className="w-5 h-5 text-primary" />
                  <span className="font-body font-medium">{feature.label}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative"
          >
            <div className="relative">
              <div className="absolute -inset-6 bg-gradient-to-br from-terracotta/20 to-sage/30 rounded-3xl blur-2xl" />
              <img
                src={aboutImg}
                alt="Khushi at Varanasi Ghats"
                loading="lazy"
                decoding="async"
                className="relative w-full rounded-3xl shadow-xl object-cover aspect-[4/5]"
              />
            </div>
            
            {/* Floating card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="absolute -bottom-8 -left-8 glass-card rounded-2xl p-6 max-w-xs"
            >
              <p className="font-heading text-2xl italic text-foreground">
                "Finding beauty in everyday moments"
              </p>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
