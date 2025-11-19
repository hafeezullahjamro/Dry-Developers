import { useQuery } from "@tanstack/react-query";
import type { Project } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function PortfolioSection() {
  const { data: projects, isLoading } = useQuery<Project[]>({
    queryKey: ["/api/public/projects"],
  });

  const portfolioProjects = projects ?? [];

  // Fallback projects for demonstration if no projects exist
  const fallbackProjects = [
    {
      id: 1,
      title: "E-Commerce Platform",
      description: "Full-stack e-commerce solution with AI-powered recommendations and modern payment integration.",
      imageUrl: "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
      technologies: ["React", "Node.js", "MongoDB"],
      projectUrl: "#",
      githubUrl: "#"
    },
    {
      id: 2,
      title: "AI Analytics Dashboard",
      description: "Real-time analytics dashboard with machine learning insights and predictive modeling.",
      imageUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
      technologies: ["Python", "TensorFlow", "D3.js"],
      projectUrl: "#",
      githubUrl: "#"
    },
    {
      id: 3,
      title: "Fitness Tracking App",
      description: "Cross-platform mobile app with workout tracking, social features, and AI coaching.",
      imageUrl: "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400",
      technologies: ["Flutter", "Firebase", "ML Kit"],
      projectUrl: "#",
      githubUrl: "#"
    }
  ];

  const displayProjects = portfolioProjects.length > 0 ? portfolioProjects : fallbackProjects;

  return (
    <section id="portfolio" className="py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-6">Our Portfolio</h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Explore our latest projects and see how we've helped businesses 
            transform their digital presence.
          </p>
        </div>
        
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-400">Loading portfolio...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayProjects.map((project) => {
              const technologies = project.technologies ?? [];
              return (
              <Card 
                key={project.id} 
                className="bg-dark-light border-gray-700 overflow-hidden hover:scale-105 transition-transform duration-300 group"
              >
                <div className="relative">
                  <img 
                    src={project.imageUrl || "https://images.unsplash.com/photo-1517077304055-6e89abbf09b0?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=400"} 
                    alt={project.title}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-dark/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </div>
                <CardContent className="p-6">
                  <h3 className="text-xl font-semibold mb-2">{project.title}</h3>
                  <p className="text-gray-300 text-sm mb-4">
                    {project.description}
                  </p>
                  
                  {technologies.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {technologies.map((tech, index) => (
                        <Badge 
                          key={index} 
                          variant="secondary" 
                          className="text-xs"
                        >
                          {tech}
                        </Badge>
                      ))}
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-primary hover:text-indigo-400 p-0"
                    >
                      View Project <i className="fas fa-arrow-right ml-1"></i>
                    </Button>
                    
                    {project.githubUrl && (
                      <a 
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-primary transition-colors"
                      >
                        <i className="fab fa-github text-lg"></i>
                      </a>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
            })}
          </div>
        )}

        {portfolioProjects.length === 0 && (
          <div className="text-center mt-8">
            <p className="text-gray-400 text-sm">
              * Portfolio projects shown are examples. Live projects will be displayed here once added by admin.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
