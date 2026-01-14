'use client';

import { County, DataFreshness } from '@/lib/types';

interface RecorderInfoProps {
  county: County;
  dataFreshness: DataFreshness;
}

export default function RecorderInfo({ county, dataFreshness }: RecorderInfoProps) {
  const getFreshnessColor = () => {
    if (dataFreshness.status === 'fresh') return 'text-green-600 dark:text-green-400';
    if (dataFreshness.status === 'aging') return 'text-yellow-600 dark:text-yellow-400';
    return 'text-red-600 dark:text-red-400';
  };

  const getFreshnessBadge = () => {
    if (dataFreshness.status === 'fresh') return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
    if (dataFreshness.status === 'aging') return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
    return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <div className="flex justify-between items-start mb-6">
        <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Recorder Reality Check
        </h2>
        <span className={`text-xs px-2 py-1 rounded-full font-medium ${getFreshnessBadge()}`}>
          {dataFreshness.status === 'fresh' ? '✓ Current' : 
           dataFreshness.status === 'aging' ? '⚠ Aging' : '⚠ Stale'}
        </span>
      </div>

      <div className="space-y-6">
        {/* Recorder Office Details */}
        <div>
          <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200 mb-3">
            {county.recorderOffice.name}
          </h3>
          
          <div className="space-y-2 text-sm">
            <div className="flex items-start">
              <span className="font-medium text-zinc-600 dark:text-zinc-400 w-24">Address:</span>
              <span className="text-zinc-900 dark:text-zinc-100">
                {county.recorderOffice.address}
              </span>
            </div>
            
            <div className="flex items-start">
              <span className="font-medium text-zinc-600 dark:text-zinc-400 w-24">Phone:</span>
              <a 
                href={`tel:${county.recorderOffice.phone}`}
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                {county.recorderOffice.phone}
              </a>
            </div>
            
            <div className="flex items-start">
              <span className="font-medium text-zinc-600 dark:text-zinc-400 w-24">Hours:</span>
              <span className="text-zinc-900 dark:text-zinc-100">
                {county.recorderOffice.hours}
              </span>
            </div>
            
            <div className="flex items-start">
              <span className="font-medium text-zinc-600 dark:text-zinc-400 w-24">Website:</span>
              <a 
                href={county.recorderOffice.website}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                Visit Recorder Site →
              </a>
            </div>
          </div>
        </div>

        {/* Office Constraints */}
        {county.recorderOffice.constraints.length > 0 && (
          <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4">
            <h4 className="font-semibold text-sm text-amber-900 dark:text-amber-200 mb-2">
              ⚠️ Office Constraints
            </h4>
            <ul className="space-y-1 text-sm text-amber-800 dark:text-amber-300">
              {county.recorderOffice.constraints.map((constraint, index) => (
                <li key={index} className="flex items-start">
                  <span className="mr-2">•</span>
                  <span>{constraint}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Recording Delay */}
        <div className="border-t border-zinc-200 dark:border-zinc-700 pt-4">
          <h4 className="font-semibold text-sm text-zinc-700 dark:text-zinc-300 mb-2">
            Recording Timeline
          </h4>
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-blue-900 dark:text-blue-200">
                Average Recording Delay
              </span>
              <span className="text-lg font-bold text-blue-700 dark:text-blue-300">
                {county.recordingDelay.averageDays} days
              </span>
            </div>
            <p className="text-xs text-blue-800 dark:text-blue-300">
              {county.recordingDelay.description}
            </p>
          </div>
        </div>

        {/* eRecording Status */}
        <div className="border-t border-zinc-200 dark:border-zinc-700 pt-4">
          <h4 className="font-semibold text-sm text-zinc-700 dark:text-zinc-300 mb-2">
            Electronic Recording
          </h4>
          <div className={`rounded-lg p-3 border ${
            county.eRecording.supported 
              ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800'
              : 'bg-gray-50 dark:bg-gray-950/20 border-gray-200 dark:border-gray-800'
          }`}>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {county.eRecording.supported ? '✓ Available' : '✗ Not Available'}
              </span>
              {county.eRecording.supported && county.eRecording.vendor && (
                <span className="text-xs text-zinc-600 dark:text-zinc-400">
                  via {county.eRecording.vendor}
                </span>
              )}
            </div>
            {county.eRecording.confidence && (
              <span className="text-xs text-zinc-500 dark:text-zinc-500 mt-1 block">
                Confidence: {county.eRecording.confidence}
              </span>
            )}
          </div>
        </div>

        {/* Online Access */}
        <div className="border-t border-zinc-200 dark:border-zinc-700 pt-4">
          <h4 className="font-semibold text-sm text-zinc-700 dark:text-zinc-300 mb-2">
            Online Document Access
          </h4>
          <div className={`rounded-lg p-3 border ${
            county.onlineAccess.available 
              ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800'
              : 'bg-gray-50 dark:bg-gray-950/20 border-gray-200 dark:border-gray-800'
          }`}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
                {county.onlineAccess.available ? '✓ Available' : '✗ Not Available'}
              </span>
            </div>
            <p className="text-xs text-zinc-700 dark:text-zinc-300">
              {county.onlineAccess.description}
            </p>
            {county.onlineAccess.url && (
              <a 
                href={county.onlineAccess.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-blue-600 dark:text-blue-400 hover:underline mt-2 inline-block"
              >
                Access Online Portal →
              </a>
            )}
          </div>
        </div>

        {/* Sources */}
        <div className="border-t border-zinc-200 dark:border-zinc-700 pt-4">
          <h4 className="font-semibold text-xs text-zinc-600 dark:text-zinc-400 mb-2">
            Data Sources
          </h4>
          <div className="space-y-1">
            {county.sources.map((source, index) => (
              <a 
                key={index}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-xs text-blue-600 dark:text-blue-400 hover:underline"
                title={source.type}
              >
                {source.title} →
              </a>
            ))}
          </div>
        </div>

        {/* Data Freshness Footer */}
        <div className={`text-xs ${getFreshnessColor()} text-center pt-2`}>
          Last updated {dataFreshness.hoursOld}h ago
          {dataFreshness.status === 'stale' && ' - Consider refreshing data'}
        </div>
      </div>
    </div>
  );
}

