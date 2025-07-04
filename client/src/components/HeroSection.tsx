import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import AnimatedCounter from "./AnimatedCounter";

export default function HeroSection() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
  }, []);

  const scrollToContact = () => {
    const element = document.getElementById("contact");
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <section id="home" className="min-h-screen flex items-center relative code-bg pt-16 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className={`text-center lg:text-left transition-all duration-1000 ${isVisible ? 'animate-fade-in-up' : 'opacity-0'}`}>
            <h1 className="text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              We Build
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
                {" "}Digital Solutions
              </span>
              <br />That Scale
            </h1>
            <p className="text-xl text-gray-300 mb-8 leading-relaxed">
              Professional software house specializing in Web Development, AI Solutions, 
              Mobile Applications, and Automation. We turn your ideas into powerful digital experiences.
            </p>
            
            {/* Stats Counter */}
            <div className="grid grid-cols-3 gap-8 mb-8">
              <div className="text-center">
                <AnimatedCounter target={47} className="text-3xl font-bold text-primary" />
                <div className="text-sm text-gray-400">Projects Delivered</div>
              </div>
              <div className="text-center">
                <AnimatedCounter target={23} className="text-3xl font-bold text-secondary" />
                <div className="text-sm text-gray-400">Expert Developers</div>
              </div>
              <div className="text-center">
                <AnimatedCounter target={98} className="text-3xl font-bold text-accent" suffix="%" />
                <div className="text-sm text-gray-400">Client Satisfaction</div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button 
                onClick={scrollToContact}
                className="bg-primary hover:bg-indigo-700 px-8 py-4 rounded-lg font-semibold transition-all transform hover:scale-105"
                size="lg"
              >
                <i className="fas fa-rocket mr-2"></i>
                Start Your Project
              </Button>
              <Button 
                onClick={() => window.location.href = "/api/login"}
                variant="outline"
                className="border-gray-600 hover:border-primary px-8 py-4 rounded-lg font-semibold transition-all"
                size="lg"
              >
                <i className="fas fa-users mr-2"></i>
                Join Our Team
              </Button>
            </div>
          </div>
          
          {/* Hero Visual */}
          <div className={`relative hidden lg:block transition-all duration-1000 delay-300 ${isVisible ? 'animate-float' : 'opacity-0'}`}>
            <div className="relative z-10 glassmorphism rounded-2xl p-8">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                </div>
                <div className="bg-dark-light rounded-lg p-4 font-mono text-sm">
                  <div className="text-secondary">const</div>
                  <div className="text-primary ml-4">solution = await</div>
                  <div className="text-accent ml-8">DRYDevelopers.build({`{`}</div>
                  <div className="text-gray-300 ml-12">innovation: true,</div>
                  <div className="text-gray-300 ml-12">quality: 'exceptional',</div>
                  <div className="text-gray-300 ml-12">delivery: 'on-time'</div>
                  <div className="text-accent ml-8">{`});`}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
