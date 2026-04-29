import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import UserProfiles from "@/components/UserProfiles";
import HowItWorks from "@/components/HowItWorks";
import Features from "@/components/Features";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

const Index = () => {
  return (
    <div className="min-h-screen">
      <Navbar />
      <Hero />
      <div id="profils">
        <UserProfiles />
      </div>
      <div id="fonctionnement">
        <HowItWorks />
      </div>
      <div id="fonctionnalites">
        <Features />
      </div>
      <div id="contact">
        <CTA />
      </div>
      <Footer />
    </div>
  );
};

export default Index;
