import { apiRequest } from "./queryClient";
import { StartScanRequest, AuditScan, ScanProgress } from "@shared/schema";

export async function startScan(data: StartScanRequest): Promise<AuditScan> {
  const response = await apiRequest('POST', '/api/scans', data);
  return response.json();
}

export async function getScan(id: string): Promise<AuditScan> {
  const response = await apiRequest('GET', `/api/scans/${id}`);
  return response.json();
}

export async function getScanProgress(id: string): Promise<ScanProgress> {
  const response = await apiRequest('GET', `/api/scans/${id}/progress`);
  return response.json();
}

export async function listScans(limit?: number): Promise<AuditScan[]> {
  const url = `/api/scans${limit ? `?limit=${limit}` : ''}`;
  const response = await apiRequest('GET', url);
  return response.json();
}

export async function exportScan(id: string, format: 'json' | 'pdf'): Promise<void> {
  const response = await apiRequest('GET', `/api/scans/${id}/export/${format}`);
  
  if (format === 'json') {
    const data = await response.json();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-${id}.json`;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  }
}
