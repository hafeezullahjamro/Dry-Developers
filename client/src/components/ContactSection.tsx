import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export default function ContactSection() {
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    budget: "",
    description: "",
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const submitRequestMutation = useMutation({
    mutationFn: async (data: FormData) => {
      await apiRequest("/api/public/client-request", {
        method: "POST",
        data,
      });
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: "Your project request has been submitted. We'll get back to you soon!",
      });
      setFormData({
        name: "",
        email: "",
        budget: "",
        description: "",
      });
      setSelectedFile(null);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to submit request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.email || !formData.description) {
      toast({
        title: "Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      });
      return;
    }

    const data = new FormData();
    data.append("name", formData.name);
    data.append("email", formData.email);
    data.append("budget", formData.budget);
    data.append("description", formData.description);
    
    if (selectedFile) {
      data.append("attachment", selectedFile);
    }

    submitRequestMutation.mutate(data);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        toast({
          title: "Error",
          description: "File size must be less than 10MB",
          variant: "destructive",
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  return (
    <section id="contact" className="py-20 bg-dark-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-6">Start Your Project</h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Ready to bring your ideas to life? Let's discuss your project 
            and create something amazing together.
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Project Submission Form */}
          <Card className="bg-dark border-gray-700">
            <CardHeader>
              <CardTitle className="text-2xl font-semibold">Submit Your Project</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Full Name *
                    </label>
                    <Input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="bg-dark-light border-gray-600 focus:border-primary"
                      placeholder="John Doe"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Email *
                    </label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="bg-dark-light border-gray-600 focus:border-primary"
                      placeholder="john@example.com"
                      required
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Project Budget
                  </label>
                  <select
                    value={formData.budget}
                    onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                    className="w-full bg-dark-light border border-gray-600 rounded-lg px-4 py-3 text-white focus:border-primary focus:outline-none transition-colors"
                  >
                    <option value="">Select Budget Range</option>
                    <option value="$1,000 - $5,000">$1,000 - $5,000</option>
                    <option value="$5,000 - $15,000">$5,000 - $15,000</option>
                    <option value="$15,000 - $50,000">$15,000 - $50,000</option>
                    <option value="$50,000+">$50,000+</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Project Description *
                  </label>
                  <Textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="bg-dark-light border-gray-600 focus:border-primary min-h-[120px]"
                    placeholder="Tell us about your project requirements, goals, and any specific features you need..."
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Attach Files (Optional)
                  </label>
                  <div className="border-2 border-dashed border-gray-600 rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer">
                    <input
                      type="file"
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-upload"
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif"
                    />
                    <label htmlFor="file-upload" className="cursor-pointer">
                      <i className="fas fa-cloud-upload-alt text-3xl text-gray-400 mb-2"></i>
                      <p className="text-gray-400">
                        {selectedFile ? selectedFile.name : "Drop files here or click to upload"}
                      </p>
                      <p className="text-sm text-gray-500 mt-1">PDF, DOC, Images (Max 10MB)</p>
                    </label>
                  </div>
                </div>
                
                <Button 
                  type="submit" 
                  disabled={submitRequestMutation.isPending}
                  className="w-full bg-primary hover:bg-indigo-700 text-white font-semibold py-3 rounded-lg transition-colors"
                >
                  {submitRequestMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Submitting...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-paper-plane mr-2"></i>
                      Submit Project Request
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>
          
          {/* Contact Information */}
          <div className="space-y-8">
            <Card className="bg-dark border-gray-700">
              <CardHeader>
                <CardTitle className="text-2xl font-semibold">Get In Touch</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
                      <i className="fas fa-envelope text-primary"></i>
                    </div>
                    <div>
                      <p className="font-medium">Email</p>
                      <p className="text-gray-400">hello@drydevelopers.com</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-secondary/20 rounded-lg flex items-center justify-center">
                      <i className="fab fa-whatsapp text-secondary"></i>
                    </div>
                    <div>
                      <p className="font-medium">WhatsApp</p>
                      <p className="text-gray-400">+1 (555) 123-4567</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center">
                      <i className="fas fa-map-marker-alt text-accent"></i>
                    </div>
                    <div>
                      <p className="font-medium">Location</p>
                      <p className="text-gray-400">University Campus, Tech Hub</p>
                    </div>
                  </div>
                </div>
                
                <div className="mt-8 pt-8 border-t border-gray-700">
                  <p className="text-sm text-gray-400 mb-4">Follow us on social media</p>
                  <div className="flex space-x-4">
                    <a href="#" className="w-10 h-10 bg-dark-light rounded-lg flex items-center justify-center hover:bg-primary transition-colors">
                      <i className="fab fa-github"></i>
                    </a>
                    <a href="#" className="w-10 h-10 bg-dark-light rounded-lg flex items-center justify-center hover:bg-primary transition-colors">
                      <i className="fab fa-linkedin"></i>
                    </a>
                    <a href="#" className="w-10 h-10 bg-dark-light rounded-lg flex items-center justify-center hover:bg-primary transition-colors">
                      <i className="fab fa-twitter"></i>
                    </a>
                    <a href="#" className="w-10 h-10 bg-dark-light rounded-lg flex items-center justify-center hover:bg-primary transition-colors">
                      <i className="fab fa-instagram"></i>
                    </a>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            {/* Quick Stats */}
            <Card className="bg-gradient-to-br from-primary/10 to-secondary/10 border-gray-700">
              <CardContent className="p-8">
                <h3 className="text-xl font-semibold mb-4">Why Choose Us?</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Average Response Time</span>
                    <span className="font-semibold text-primary">{"< 2 hours"}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Project Success Rate</span>
                    <span className="font-semibold text-secondary">98%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-300">Client Satisfaction</span>
                    <span className="font-semibold text-accent">4.9/5.0</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </section>
  );
}
