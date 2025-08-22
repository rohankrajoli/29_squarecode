import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Play, CheckCircle, Shield, Activity, Search, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { startScan } from "@/lib/api";
import { AuditScan } from "@shared/schema";
import { useMutation } from "@tanstack/react-query";

interface ScanInputProps {
  onScanStarted: (scan: AuditScan) => void;
}

export default function ScanInput({ onScanStarted }: ScanInputProps) {
  const [url, setUrl] = useState("https://example.com");
  const [isValidUrl, setIsValidUrl] = useState(true);
  const { toast } = useToast();

  const startScanMutation = useMutation({
    mutationFn: startScan,
    onSuccess: (scan) => {
      toast({
        title: "Scan started",
        description: `Audit scan for ${scan.url} has been initiated.`,
      });
      onScanStarted(scan);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const validateUrl = (urlString: string) => {
    try {
      new URL(urlString);
      setIsValidUrl(true);
      return true;
    } catch {
      setIsValidUrl(false);
      return false;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateUrl(url)) {
      toast({
        title: "Invalid URL",
        description: "Please enter a valid URL (e.g., https://example.com)",
        variant: "destructive",
      });
      return;
    }

    startScanMutation.mutate({ url });
  };

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">WebAudit Pro</h1>
          <p className="text-slate-600">Comprehensive website analysis for security, performance, SEO, and accessibility</p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="flex items-center space-x-2 p-3 bg-red-50 rounded-lg">
            <Shield className="h-5 w-5 text-red-600" />
            <span className="text-sm font-medium text-red-900">Security</span>
          </div>
          <div className="flex items-center space-x-2 p-3 bg-blue-50 rounded-lg">
            <Activity className="h-5 w-5 text-blue-600" />
            <span className="text-sm font-medium text-blue-900">Performance</span>
          </div>
          <div className="flex items-center space-x-2 p-3 bg-green-50 rounded-lg">
            <Search className="h-5 w-5 text-green-600" />
            <span className="text-sm font-medium text-green-900">SEO</span>
          </div>
          <div className="flex items-center space-x-2 p-3 bg-purple-50 rounded-lg">
            <Eye className="h-5 w-5 text-purple-600" />
            <span className="text-sm font-medium text-purple-900">Accessibility</span>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="url" className="block text-sm font-medium text-slate-700 mb-2">
              Enter Website URL to Analyze
            </Label>
            <div className="relative">
              <Input
                id="url"
                type="url"
                placeholder="https://example.com"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  if (e.target.value) validateUrl(e.target.value);
                }}
                className={`pr-24 text-lg h-12 ${!isValidUrl ? 'border-red-500' : ''}`}
                required
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => validateUrl(url)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 h-8"
              >
                {isValidUrl ? (
                  <CheckCircle className="h-4 w-4 text-green-600" />
                ) : (
                  "Validate"
                )}
              </Button>
            </div>
          </div>
          
          <div className="flex justify-center">
            <Button 
              type="submit" 
              size="lg"
              className="px-8 py-3 bg-blue-600 hover:bg-blue-700 text-lg font-medium"
              disabled={startScanMutation.isPending}
            >
              {startScanMutation.isPending ? (
                "Starting Analysis..."
              ) : (
                <>
                  <Play className="h-5 w-5 mr-2" />
                  Start Website Audit
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
