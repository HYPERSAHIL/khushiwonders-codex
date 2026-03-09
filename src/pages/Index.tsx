import { useState, useCallback } from "react";
import { AnimatePresence } from "framer-motion";
import Header from "@/components/Header";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import GallerySection from "@/components/GallerySection";
import GuestbookSection from "@/components/GuestbookSection";
import NewsletterSection from "@/components/NewsletterSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";
import SectionDivider from "@/components/SectionDivider";
import CinematicIntro from "@/components/CinematicIntro";
import CustomCursor from "@/components/CustomCursor";
import CreditBadge from "@/components/CreditBadge";
import VaranasiWidget from "@/components/VaranasiWidget";


const Index = () => {
  const [introComplete, setIntroComplete] = useState(false);
  const handleIntroComplete = useCallback(() => setIntroComplete(true), []);

  return (
    <>
      <CustomCursor />
      <CreditBadge />
      <VaranasiWidget />
      
      <AnimatePresence>
        {!introComplete && <CinematicIntro onComplete={handleIntroComplete} />}
      </AnimatePresence>
      <main className="min-h-screen overflow-x-hidden">
        <Header />
        <HeroSection />
        <SectionDivider />
        <AboutSection />
        <SectionDivider />
        <GallerySection />
        <SectionDivider />
        <GuestbookSection />
        <SectionDivider />
        <NewsletterSection />
        <SectionDivider />
        <ContactSection />
        <Footer />
      </main>
    </>
  );
};

export default Index;
