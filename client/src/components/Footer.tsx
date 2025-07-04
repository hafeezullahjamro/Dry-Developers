import Logo from "@/components/Logo";

export default function Footer() {
  return (
    <footer className="bg-dark-light py-12 border-t border-gray-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Logo variant="text" />
            <p className="text-gray-400 text-sm">
              Professional software house delivering innovative digital solutions 
              that scale with your business needs.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Services</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#services" className="hover:text-primary transition-colors">Web Development</a></li>
              <li><a href="#services" className="hover:text-primary transition-colors">AI Solutions</a></li>
              <li><a href="#services" className="hover:text-primary transition-colors">Mobile Apps</a></li>
              <li><a href="#services" className="hover:text-primary transition-colors">Automation</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Company</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#about" className="hover:text-primary transition-colors">About Us</a></li>
              <li><a href="#team" className="hover:text-primary transition-colors">Our Team</a></li>
              <li><a href="#portfolio" className="hover:text-primary transition-colors">Portfolio</a></li>
              <li><a href="#contact" className="hover:text-primary transition-colors">Contact</a></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Connect</h3>
            <div className="flex space-x-3 mb-4">
              <a href="#" className="w-8 h-8 bg-dark rounded-lg flex items-center justify-center hover:bg-primary transition-colors">
                <i className="fab fa-github text-sm"></i>
              </a>
              <a href="#" className="w-8 h-8 bg-dark rounded-lg flex items-center justify-center hover:bg-primary transition-colors">
                <i className="fab fa-linkedin text-sm"></i>
              </a>
              <a href="#" className="w-8 h-8 bg-dark rounded-lg flex items-center justify-center hover:bg-primary transition-colors">
                <i className="fab fa-twitter text-sm"></i>
              </a>
            </div>
            <p className="text-gray-400 text-sm">hello@drydevelopers.com</p>
          </div>
        </div>
        
        <div className="border-t border-gray-700 mt-8 pt-8 text-center">
          <p className="text-gray-400 text-sm">
            © 2024 DRY Developers. All rights reserved. | Don't Repeat Yourself - We Build Once, Scale Forever.
          </p>
        </div>
      </div>
    </footer>
  );
}
