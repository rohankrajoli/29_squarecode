import { useState } from "react";
import ScanInput from "@/components/scan-input";
import ScanProgress from "@/components/scan-progress";
import ScanResults from "@/components/scan-results";
import { AuditScan } from "@shared/schema";

export default function Home() {
  const [currentScan, setCurrentScan] = useState<AuditScan | null>(null);
  const [showResults, setShowResults] = useState(false);

  const handleScanStarted = (scan: AuditScan) => {
    setCurrentScan(scan);
    setShowResults(false);
  };

  const handleScanCompleted = (scan: AuditScan) => {
    setCurrentScan(scan);
    setShowResults(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <ScanInput onScanStarted={handleScanStarted} />
      
      {currentScan && !showResults && (
        <ScanProgress 
          scanId={currentScan.id} 
          onScanCompleted={handleScanCompleted}
        />
      )}
      
      {currentScan && showResults && (
        <ScanResults scan={currentScan} />
      )}
    </div>
  );
}
