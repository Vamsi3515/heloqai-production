"use client"

import FAQSection from "@/components/landingpage/FAQSection";
import FeaturesSection from "@/components/landingpage/FeaturesSection";
import Footer from "@/components/landingpage/Footer";
import HeroSection from "@/components/landingpage/HeroSection";
import HowItWorksSection from "@/components/landingpage/HowItWorksSection";
import PricingSection from "@/components/landingpage/PricingSection";
import ScreenLoader from "@/components/ScreenLoader";
import Navbar from "@/components/ui/Navbar";
import { useState } from "react";

const HomePage = () => {

  return (
    <main className="flex w-full flex-col justify-center">
      <Navbar />
      <HeroSection />
      <FeaturesSection />
      <HowItWorksSection />
      <PricingSection />
      <FAQSection />
      <Footer />
    </main>
  );
};

export default HomePage;