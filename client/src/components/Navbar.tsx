import { useState } from "react";
import { Button } from "@/components/ui/button";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";

interface NavbarProps {
  activeSection?: string;
}

export default function Navbar({ activeSection }: NavbarProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className="fixed top-0 w-full z-50 glassmorphism transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Logo size="sm" />

          {/* Desktop Navigation */}
          <div className="hidden md:flex space-x-8">
            {["home", "about", "services", "team", "portfolio", "contact"].map((section) => (
              <button
                key={section}
                onClick={() => scrollToSection(section)}
                className={`capitalize transition-colors ${
                  activeSection === section ? "text-primary" : "text-primary dark:text-white hover:text-primary"
                }`}
              >
                {section}
              </button>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            <ThemeToggle />
            <Button 
              onClick={() => window.location.href = "/api/login"}
              variant="ghost"
              size="sm"
              className="hover:text-primary"
            >
              Login
            </Button>
            <Button 
              onClick={() => scrollToSection("contact")}
              className="bg-primary hover:bg-indigo-700"
              size="sm"
            >
              Hire Us
            </Button>
          </div>

          {/* Mobile Menu Button */}
          <button 
            className="md:hidden text-white"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            <i className="fas fa-bars text-xl"></i>
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden absolute top-16 left-0 right-0 bg-dark-light border-t border-gray-700">
            <div className="px-4 py-4 space-y-4">
              {["home", "about", "services", "team", "portfolio", "contact"].map((section) => (
                <button
                  key={section}
                  onClick={() => scrollToSection(section)}
                  className="block w-full text-left capitalize py-2 hover:text-primary transition-colors"
                >
                  {section}
                </button>
              ))}
              <div className="border-t border-gray-700 pt-4 space-y-2">
                <Button 
                  onClick={() => window.location.href = "/api/login"}
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start"
                >
                  Login
                </Button>
                <Button 
                  onClick={() => scrollToSection("contact")}
                  className="w-full bg-primary hover:bg-indigo-700"
                  size="sm"
                >
                  Hire Us
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
