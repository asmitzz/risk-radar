'use client';

import { Playbook } from '@/lib/types';
import { useState } from 'react';

interface ExportButtonProps {
  playbook: Playbook;
  county: string;
  address?: string;
}

export default function ExportButton({ playbook, county, address }: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'docx'>('pdf');

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const response = await fetch('/api/export', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          playbook,
          county,
          address,
          format: exportFormat
        }),
      });

      if (!response.ok) {
        throw new Error('Export failed');
      }

      // Get the blob from response
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `gap-radar-playbook-${county.toLowerCase().replace(/\s+/g, '-')}-${Date.now()}.${exportFormat}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export playbook. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex items-center gap-3">
      <select
        value={exportFormat}
        onChange={(e) => setExportFormat(e.target.value as 'pdf' | 'docx')}
        className="px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 text-sm"
        disabled={isExporting}
      >
        <option value="pdf">PDF</option>
        <option value="docx">Word (.docx)</option>
      </select>
      
      <button
        onClick={handleExport}
        disabled={isExporting}
        className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-400 text-white rounded-lg font-medium text-sm transition-colors flex items-center gap-2"
      >
        {isExporting ? (
          <>
            <span className="animate-spin">⏳</span>
            Exporting...
          </>
        ) : (
          <>
            <span>📥</span>
            Export Playbook
          </>
        )}
      </button>
    </div>
  );
}

