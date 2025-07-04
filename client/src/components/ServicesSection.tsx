export default function ServicesSection() {
  const services = [
    {
      icon: "fas fa-globe",
      title: "Web Development",
      description: "Modern, responsive websites and web applications using React, Node.js, and cutting-edge frameworks.",
      features: ["Frontend Development", "Backend APIs", "Database Design", "Cloud Deployment"],
      gradient: "from-primary to-indigo-700"
    },
    {
      icon: "fas fa-brain",
      title: "AI Solutions",
      description: "Intelligent automation and machine learning solutions to enhance your business processes.",
      features: ["Machine Learning", "Natural Language Processing", "Computer Vision", "Chatbot Development"],
      gradient: "from-secondary to-green-700"
    },
    {
      icon: "fas fa-mobile-alt",
      title: "Mobile Apps",
      description: "Native and cross-platform mobile applications for iOS and Android platforms.",
      features: ["React Native", "Flutter Development", "UI/UX Design", "App Store Deployment"],
      gradient: "from-accent to-orange-700"
    },
    {
      icon: "fas fa-cogs",
      title: "Automation",
      description: "Streamline your workflows with custom automation solutions and integrations.",
      features: ["Process Automation", "API Integrations", "Workflow Optimization", "Custom Scripts"],
      gradient: "from-purple-600 to-pink-700"
    }
  ];

  return (
    <section id="services" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-6">Our Services</h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            From concept to deployment, we offer comprehensive development services 
            tailored to your business needs.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {services.map((service, index) => (
            <div 
              key={index}
              className="group bg-gradient-to-br from-dark-light to-dark rounded-xl p-8 hover:scale-105 transition-transform duration-300"
            >
              <div className={`w-16 h-16 bg-gradient-to-br ${service.gradient} rounded-lg flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                <i className={`${service.icon} text-white text-2xl`}></i>
              </div>
              <h3 className="text-xl font-semibold mb-4">{service.title}</h3>
              <p className="text-gray-300 mb-4">{service.description}</p>
              <ul className="text-sm text-gray-400 space-y-1">
                {service.features.map((feature, featureIndex) => (
                  <li key={featureIndex}>• {feature}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
