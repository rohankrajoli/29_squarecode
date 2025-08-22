import { Button } from "@/components/ui/button";
import { Shield, Menu } from "lucide-react";

export default function Navbar() {
  return (
    <nav className="bg-white border-b border-slate-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <span className="text-xl font-bold text-slate-900">WebAudit Pro</span>
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-6">
            <a href="#" className="text-slate-600 hover:text-blue-600 transition-colors">Dashboard</a>
            <a href="#" className="text-slate-600 hover:text-blue-600 transition-colors">Reports</a>
            <a href="#" className="text-slate-600 hover:text-blue-600 transition-colors">API</a>
            <Button className="bg-blue-600 hover:bg-blue-700">
              New Scan
            </Button>
          </div>
          
          <button className="md:hidden">
            <Menu className="h-5 w-5 text-slate-600" />
          </button>
        </div>
      </div>
    </nav>
  );
}
