import { useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Shield, Gauge, Search, Infinity, CheckCircle, Loader2, Clock } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getScanProgress, getScan } from "@/lib/api";
import { AuditScan, ScanProgress as ScanProgressType } from "@shared/schema";

interface ScanProgressProps {
  scanId: string;
  onScanCompleted: (scan: AuditScan) => void;
}

const scanSteps = [
  { id: 'security', label: 'Security Analysis', icon: Shield, color: 'text-red-600' },
  { id: 'performance', label: 'Performance Testing', icon: Gauge, color: 'text-orange-600' },
  { id: 'seo', label: 'SEO Analysis', icon: Search, color: 'text-green-600' },
  { id: 'accessibility', label: 'Accessibility Check', icon: Infinity, color: 'text-blue-600' },
];

export default function ScanProgress({ scanId, onScanCompleted }: ScanProgressProps) {
  const { data: progress } = useQuery<ScanProgressType>({
    queryKey: ['/api/scans', scanId, 'progress'],
    refetchInterval: 1000,
    enabled: !!scanId,
  });

  const { data: scan } = useQuery<AuditScan>({
    queryKey: ['/api/scans', scanId],
    refetchInterval: 2000,
    enabled: !!scanId,
  });

  useEffect(() => {
    if (scan?.status === 'completed') {
      onScanCompleted(scan);
    }
  }, [scan, onScanCompleted]);

  if (!progress) return null;

  const getStepStatus = (stepIndex: number) => {
    const stepProgress = (stepIndex + 1) * 25;
    if (progress.progress >= stepProgress) return 'complete';
    if (progress.progress > stepIndex * 25) return 'active';
    return 'pending';
  };

  const getEstimatedTimeRemaining = () => {
    if (progress.progress === 0) return "2m 30s";
    if (progress.progress < 25) return "2m 00s";
    if (progress.progress < 50) return "1m 30s";
    if (progress.progress < 75) return "1m 00s";
    if (progress.progress < 90) return "30s";
    return "10s";
  };

  return (
    <Card className="mb-8">
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">Scan Progress</h3>
          <div className="flex items-center space-x-2 text-sm text-slate-600">
            <Clock className="h-4 w-4" />
            <span>Est. {getEstimatedTimeRemaining()} remaining</span>
          </div>
        </div>
        
        <div className="space-y-4">
          {scanSteps.map((step, index) => {
            const status = getStepStatus(index);
            const StepIcon = step.icon;
            
            return (
              <div key={step.id} className="flex items-center space-x-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  status === 'complete' 
                    ? 'bg-emerald-600' 
                    : status === 'active' 
                    ? 'bg-blue-600 animate-pulse' 
                    : 'bg-slate-300'
                }`}>
                  {status === 'complete' ? (
                    <CheckCircle className="h-4 w-4 text-white" />
                  ) : status === 'active' ? (
                    <Loader2 className="h-4 w-4 text-white animate-spin" />
                  ) : (
                    <StepIcon className="h-4 w-4 text-slate-500" />
                  )}
                </div>
                <div className="flex-1">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm font-medium text-slate-900">{step.label}</span>
                    <span className={`text-xs ${
                      status === 'complete' 
                        ? 'text-emerald-600' 
                        : status === 'active' 
                        ? 'text-blue-600' 
                        : 'text-slate-500'
                    }`}>
                      {status === 'complete' ? 'Complete' : status === 'active' ? 'Running...' : 'Pending'}
                    </span>
                  </div>
                  <Progress 
                    value={status === 'complete' ? 100 : status === 'active' ? Math.min(progress.progress - index * 25, 100) : 0} 
                    className="h-2"
                  />
                </div>
              </div>
            );
          })}
        </div>

        {progress.status === 'failed' && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-sm text-red-800">
              <strong>Scan failed:</strong> {progress.currentStep}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
