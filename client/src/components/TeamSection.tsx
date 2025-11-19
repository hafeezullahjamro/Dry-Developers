import { useQuery } from "@tanstack/react-query";
import type { User } from "@shared/schema";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default function TeamSection() {
  const { data: developers, isLoading } = useQuery<User[]>({
    queryKey: ["/api/public/developers"],
  });

  const teamMembers = developers ?? [];

  return (
    <section id="team" className="py-20 bg-dark-light">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold mb-6">Meet Our Team</h2>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Our diverse team of experts brings together years of experience 
            and cutting-edge skills to deliver exceptional results.
          </p>
        </div>
        
        {isLoading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            <p className="mt-4 text-gray-400">Loading team members...</p>
          </div>
        ) : teamMembers.length === 0 ? (
          <div className="text-center py-12">
            <i className="fas fa-users text-4xl text-gray-600 mb-4"></i>
            <p className="text-gray-400">No team members available at the moment.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {teamMembers.map((member) => {
              const skills = member.skills ?? [];
              const rating = member.rating ? Number(member.rating) : null;
              const fullName = [member.firstName, member.lastName].filter(Boolean).join(" ") || "DRY Developer";
              return (
              <Card key={member.id} className="bg-dark border-gray-700 hover:bg-gray-800 transition-colors group">
                <CardContent className="p-6 text-center">
                  <img 
                    src={member.profileImageUrl || "https://via.placeholder.com/96x96?text=Dev"} 
                    alt={fullName}
                    className="w-24 h-24 rounded-full mx-auto mb-4 object-cover group-hover:scale-110 transition-transform"
                  />
                  <h3 className="text-lg font-semibold mb-2">
                    {fullName}
                  </h3>
                  <p className="text-primary text-sm mb-3">{member.position || "Developer"}</p>
                  
                  {skills.length > 0 && (
                    <div className="flex flex-wrap gap-2 justify-center mb-4">
                      {skills.slice(0, 3).map((skill, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  )}

                  {rating !== null && (
                    <div className="text-yellow-500 text-sm mb-4">
                      <i className="fas fa-star mr-1"></i>
                      {rating.toFixed(1)}
                    </div>
                  )}
                  
                  <div className="flex justify-center space-x-3">
                    {member.githubUrl && (
                      <a 
                        href={member.githubUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-primary transition-colors"
                      >
                        <i className="fab fa-github"></i>
                      </a>
                    )}
                    {member.linkedinUrl && (
                      <a 
                        href={member.linkedinUrl} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-primary transition-colors"
                      >
                        <i className="fab fa-linkedin"></i>
                      </a>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
