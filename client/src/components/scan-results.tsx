import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, 
  Gauge, 
  Search, 
  Infinity, 
  FileText, 
  Code, 
  Clock, 
  AlertTriangle,
  Info,
  AlertCircle,
  Download
} from "lucide-react";
import { AuditScan, AuditIssue } from "@shared/schema";
import { exportScan } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface ScanResultsProps {
  scan: AuditScan;
}

const severityConfig = {
  critical: {
    color: 'bg-red-600',
    bgColor: 'bg-red-50 border-red-200',
    textColor: 'text-red-900',
    icon: AlertCircle,
    badgeVariant: 'destructive' as const,
  },
  medium: {
    color: 'bg-orange-600',
    bgColor: 'bg-orange-50 border-orange-200',
    textColor: 'text-orange-900',
    icon: AlertTriangle,
    badgeVariant: 'secondary' as const,
  },
  low: {
    color: 'bg-blue-500',
    bgColor: 'bg-blue-50 border-blue-200',
    textColor: 'text-blue-900',
    icon: Info,
    badgeVariant: 'outline' as const,
  },
};

const categoryIcons = {
  security: Shield,
  performance: Gauge,
  seo: Search,
  accessibility: Infinity,
};

const categoryColors = {
  security: 'text-red-600',
  performance: 'text-orange-600',
  seo: 'text-green-600',
  accessibility: 'text-blue-600',
};

export default function ScanResults({ scan }: ScanResultsProps) {
  const [activeTab, setActiveTab] = useState('security');
  const { toast } = useToast();

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return 'bg-emerald-600';
    if (score >= 60) return 'bg-orange-600';
    return 'bg-red-600';
  };

  const getIssuesByCategory = (category: keyof typeof categoryIcons) => {
    return scan.issues?.filter(issue => issue.category === category) || [];
  };

  const getIssueCounts = () => {
    const counts = { critical: 0, medium: 0, low: 0, total: 0 };
    scan.issues?.forEach(issue => {
      counts[issue.severity]++;
      counts.total++;
    });
    return counts;
  };

  const handleExport = async (format: 'json' | 'pdf') => {
    try {
      await exportScan(scan.id, format);
      toast({
        title: "Export started",
        description: `Your ${format.toUpperCase()} report is being prepared for download.`,
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "There was an error exporting your report.",
        variant: "destructive",
      });
    }
  };

  const issueCounts = getIssueCounts();

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Main Results */}
      <div className="lg:col-span-3">
        {/* Score Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {scan.scores && Object.entries(scan.scores).map(([category, score]) => {
            if (category === 'overall') return null;
            const Icon = categoryIcons[category as keyof typeof categoryIcons];
            const colorClass = categoryColors[category as keyof typeof categoryColors];
            
            return (
              <Card key={category}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-medium text-slate-700 capitalize">{category}</h3>
                    <Icon className={`h-5 w-5 ${colorClass}`} />
                  </div>
                  <div className="flex items-baseline space-x-2">
                    <span className={`text-3xl font-bold ${getScoreColor(score)}`}>{score}</span>
                    <span className="text-sm text-slate-500">/100</span>
                  </div>
                  <div className="mt-2">
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${getProgressColor(score)}`}
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Detailed Results */}
        <Card>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="border-b border-slate-200">
              <TabsList className="h-auto p-0 bg-transparent">
                {Object.keys(categoryIcons).map(category => {
                  const issues = getIssuesByCategory(category as keyof typeof categoryIcons);
                  return (
                    <TabsTrigger
                      key={category}
                      value={category}
                      className="py-4 px-6 capitalize data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:text-blue-600 rounded-none bg-transparent"
                    >
                      {category} Issues ({issues.length})
                    </TabsTrigger>
                  );
                })}
              </TabsList>
            </div>

            {Object.keys(categoryIcons).map(category => {
              const issues = getIssuesByCategory(category as keyof typeof categoryIcons);
              
              return (
                <TabsContent key={category} value={category} className="p-6 mt-0">
                  {issues.length === 0 ? (
                    <div className="text-center py-8">
                      <div className="text-slate-400 mb-2">
                        <Info className="h-12 w-12 mx-auto" />
                      </div>
                      <p className="text-slate-600">No issues found in this category</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {issues.map(issue => {
                        const config = severityConfig[issue.severity];
                        const SeverityIcon = config.icon;
                        
                        return (
                          <div key={issue.id} className={`border rounded-lg p-4 ${config.bgColor}`}>
                            <div className="flex items-start space-x-3">
                              <div className={`w-6 h-6 ${config.color} rounded-full flex items-center justify-center flex-shrink-0 mt-0.5`}>
                                <SeverityIcon className="h-3 w-3 text-white" />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between mb-2">
                                  <h4 className={`font-semibold ${config.textColor}`}>{issue.title}</h4>
                                  <Badge variant={config.badgeVariant} className="capitalize">
                                    {issue.severity}
                                  </Badge>
                                </div>
                                
                                <p className="text-sm text-slate-700 mb-3">{issue.description}</p>
                                
                                {/* Evidence */}
                                <div className="bg-white rounded border p-3 mb-3">
                                  <h5 className="font-medium text-slate-900 mb-2 text-xs uppercase tracking-wide">Evidence</h5>
                                  <code className="text-xs text-slate-600 bg-slate-100 px-2 py-1 rounded break-all">
                                    {issue.evidence}
                                  </code>
                                </div>
                                
                                {/* Recommendation */}
                                <div className="bg-white rounded border p-3">
                                  <h5 className="font-medium text-slate-900 mb-2 text-xs uppercase tracking-wide">Recommendation</h5>
                                  <p className="text-sm text-slate-700 mb-2">{issue.recommendation}</p>
                                  {issue.sampleCode && (
                                    <pre className="bg-slate-900 text-slate-100 p-2 rounded text-xs overflow-x-auto">
                                      <code>{issue.sampleCode}</code>
                                    </pre>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </TabsContent>
              );
            })}
          </Tabs>
        </Card>
      </div>

      {/* Sidebar */}
      <div className="space-y-6">
        {/* Quick Actions */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Quick Actions</h3>
            <div className="space-y-3">
              <Button 
                variant="ghost" 
                className="w-full justify-start"
                onClick={() => handleExport('json')}
              >
                <Code className="h-4 w-4 mr-3 text-slate-600" />
                <span className="text-sm font-medium text-slate-700">Export JSON Data</span>
              </Button>
              <Button variant="ghost" className="w-full justify-start">
                <Clock className="h-4 w-4 mr-3 text-blue-600" />
                <span className="text-sm font-medium text-slate-700">Schedule Re-scan</span>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Scan Details */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Scan Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Target URL:</span>
                <span className="text-slate-900 font-medium truncate ml-2">{new URL(scan.url).hostname}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Risk Profile:</span>
                <span className="text-slate-900 font-medium capitalize">{scan.riskProfile}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Scan Time:</span>
                <span className="text-slate-900 font-medium">
                  {scan.scanDuration ? `${(scan.scanDuration / 1000).toFixed(0)}s` : '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Last Updated:</span>
                <span className="text-slate-900 font-medium">
                  {scan.completedAt ? new Date(scan.completedAt).toLocaleString() : 'Running...'}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Issue Summary */}
        <Card>
          <CardContent className="p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Issue Summary</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-red-600 rounded-full" />
                  <span className="text-sm text-slate-700">Critical</span>
                </div>
                <span className="font-semibold text-slate-900">{issueCounts.critical}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-orange-600 rounded-full" />
                  <span className="text-sm text-slate-700">Medium</span>
                </div>
                <span className="font-semibold text-slate-900">{issueCounts.medium}</span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full" />
                  <span className="text-sm text-slate-700">Low</span>
                </div>
                <span className="font-semibold text-slate-900">{issueCounts.low}</span>
              </div>
              <div className="pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-700">Total Issues</span>
                  <span className="font-bold text-slate-900">{issueCounts.total}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
