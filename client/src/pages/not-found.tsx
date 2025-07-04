import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-dark">
      <Card className="w-full max-w-md mx-4 bg-dark-light border-gray-700">
        <CardContent className="pt-6 text-center">
          <div className="mb-6">
            <i className="fas fa-exclamation-triangle text-6xl text-accent mb-4"></i>
            <h1 className="text-3xl font-bold text-white mb-2">404</h1>
            <h2 className="text-xl font-semibold text-gray-300">Page Not Found</h2>
          </div>

          <p className="mt-4 text-sm text-gray-400 mb-6">
            The page you're looking for doesn't exist or has been moved.
          </p>

          <Button 
            onClick={() => window.location.href = "/"}
            className="bg-primary hover:bg-indigo-700"
          >
            <i className="fas fa-home mr-2"></i>
            Back to Home
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
