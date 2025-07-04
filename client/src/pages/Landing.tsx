import { useEffect, useState } from "react";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import ServicesSection from "@/components/ServicesSection";
import TeamSection from "@/components/TeamSection";
import PortfolioSection from "@/components/PortfolioSection";
import ContactSection from "@/components/ContactSection";
import Footer from "@/components/Footer";

export default function Landing() {
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "about", "services", "team", "portfolio", "contact"];
      const scrollPosition = window.scrollY + 100;

      for (const section of sections) {
        const element = document.getElementById(section);
        if (element) {
          const { offsetTop, offsetHeight } = element;
          if (scrollPosition >= offsetTop && scrollPosition < offsetTop + offsetHeight) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar activeSection={activeSection} />
      <HeroSection />
      
      {/* About Section */}
      <section id="about" className="py-20 bg-surface">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold mb-6">About DRY Developers</h2>
            <p className="text-xl text-secondary dark:text-gray-300 max-w-3xl mx-auto">
              We're a university-based team of passionate developers who believe in the 
              DRY principle - Don't Repeat Yourself. We create efficient, scalable solutions 
              that solve real-world problems.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <div className="bg-dark rounded-xl p-8 hover:bg-gray-800 transition-colors">
              <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center mb-6">
                <i className="fas fa-lightbulb text-primary text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold mb-4">Innovation First</h3>
              <p className="text-gray-300">We leverage cutting-edge technologies to build future-ready solutions.</p>
            </div>
            
            <div className="bg-dark rounded-xl p-8 hover:bg-gray-800 transition-colors">
              <div className="w-12 h-12 bg-secondary/20 rounded-lg flex items-center justify-center mb-6">
                <i className="fas fa-users text-secondary text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold mb-4">Team Excellence</h3>
              <p className="text-gray-300">Our diverse team brings together expertise from multiple domains.</p>
            </div>
            
            <div className="bg-dark rounded-xl p-8 hover:bg-gray-800 transition-colors">
              <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center mb-6">
                <i className="fas fa-clock text-accent text-xl"></i>
              </div>
              <h3 className="text-xl font-semibold mb-4">Timely Delivery</h3>
              <p className="text-secondary dark:text-gray-300">We understand the importance of deadlines and deliver on time, every time.</p>
            </div>
          </div>
        </div>
      </section>

      <ServicesSection />
      <TeamSection />
      <PortfolioSection />
      <ContactSection />
      <Footer />
    </div>
  );
}
