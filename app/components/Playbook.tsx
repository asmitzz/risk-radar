'use client';

import { Playbook as PlaybookType } from '@/lib/types';
import { useState } from 'react';

interface PlaybookProps {
  playbook: PlaybookType;
}

export default function Playbook({ playbook }: PlaybookProps) {
  const [expandedTemplate, setExpandedTemplate] = useState<number | null>(null);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border-red-300 dark:border-red-700';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200 border-orange-300 dark:border-orange-700';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border-yellow-300 dark:border-yellow-700';
      default: return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 border-blue-300 dark:border-blue-700';
    }
  };

  const getPriorityIcon = (priority: string) => {
    switch (priority) {
      case 'critical': return '🚨';
      case 'high': return '⚠️';
      case 'medium': return '📌';
      default: return 'ℹ️';
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <h2 className="text-2xl font-bold mb-6 text-zinc-900 dark:text-zinc-50">
        Underwriting Playbook
      </h2>

      <div className="space-y-6">
        {/* Bringdown Cadence */}
        <div className="bg-blue-50 dark:bg-blue-950/20 border-2 border-blue-300 dark:border-blue-800 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-blue-900 dark:text-blue-200 mb-2">
            Recommended Bringdown Cadence
          </h3>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-3xl font-bold text-blue-700 dark:text-blue-300">
              {playbook.bringdownCadence.hoursBeforeClose}h
            </span>
            <span className="text-sm text-blue-800 dark:text-blue-300">before closing</span>
          </div>
          <p className="text-sm text-blue-900 dark:text-blue-200 mb-3">
            {playbook.bringdownCadence.description}
          </p>
          
          <div className="mt-3 pt-3 border-t border-blue-200 dark:border-blue-800">
            <h4 className="text-xs font-semibold text-blue-800 dark:text-blue-300 mb-2">
              Checkdown Timeline:
            </h4>
            <ul className="space-y-1">
              {playbook.bringdownCadence.checkpoints.map((checkpoint, index) => (
                <li key={index} className="text-xs text-blue-800 dark:text-blue-300 flex items-start">
                  <span className="mr-2 font-bold">{index + 1}.</span>
                  <span>{checkpoint}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Recommendations */}
        <div>
          <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200 mb-3">
            Action Items
          </h3>
          <div className="space-y-3">
            {playbook.recommendations.map((rec, index) => (
              <div 
                key={index}
                className={`border rounded-lg p-3 ${getPriorityColor(rec.priority)}`}
              >
                <div className="flex items-start gap-2">
                  <span className="text-lg">{getPriorityIcon(rec.priority)}</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold uppercase">
                        {rec.priority}
                      </span>
                      <span className="text-xs opacity-75">
                        {rec.category}
                      </span>
                    </div>
                    <p className="font-semibold text-sm mb-1">
                      {rec.action}
                    </p>
                    <p className="text-xs opacity-90">
                      <strong>Why:</strong> {rec.rationale}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Escalation Triggers */}
        <div className="border-t border-zinc-200 dark:border-zinc-700 pt-4">
          <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200 mb-3">
            Escalation Triggers
          </h3>
          <div className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <p className="text-xs text-red-900 dark:text-red-200 mb-2 font-medium">
              Escalate to senior underwriter if any of the following occur:
            </p>
            <ul className="space-y-2">
              {playbook.escalationTriggers.map((trigger, index) => (
                <li key={index} className="text-sm text-red-800 dark:text-red-300 flex items-start">
                  <span className="mr-2">⚠️</span>
                  <span>{trigger}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Affidavit Templates */}
        <div className="border-t border-zinc-200 dark:border-zinc-700 pt-4">
          <h3 className="text-lg font-semibold text-zinc-800 dark:text-zinc-200 mb-3">
            Recommended Documentation
          </h3>
          <div className="space-y-3">
            {playbook.affidavitTemplates.map((template, index) => (
              <div 
                key={index}
                className="border border-zinc-300 dark:border-zinc-700 rounded-lg overflow-hidden"
              >
                <button
                  onClick={() => setExpandedTemplate(expandedTemplate === index ? null : index)}
                  className="w-full text-left p-4 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm text-zinc-900 dark:text-zinc-100 mb-1">
                        {template.name}
                      </h4>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400">
                        {template.purpose}
                      </p>
                    </div>
                    <span className="text-zinc-400 dark:text-zinc-600 ml-2">
                      {expandedTemplate === index ? '▼' : '▶'}
                    </span>
                  </div>
                </button>
                
                {expandedTemplate === index && (
                  <div className="border-t border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 p-4">
                    <div className="mb-3">
                      <h5 className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                        Required Fields:
                      </h5>
                      <div className="flex flex-wrap gap-2">
                        {template.requiredFields.map((field, fieldIndex) => (
                          <span 
                            key={fieldIndex}
                            className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded"
                          >
                            {field}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded p-3">
                      <pre className="text-xs whitespace-pre-wrap font-mono text-zinc-800 dark:text-zinc-200 overflow-x-auto">
                        {template.template}
                      </pre>
                    </div>
                    
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(template.template);
                        alert('Template copied to clipboard!');
                      }}
                      className="mt-3 text-xs px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                    >
                      Copy to Clipboard
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Timestamp */}
        <div className="border-t border-zinc-200 dark:border-zinc-700 pt-4">
          <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center">
            Playbook generated at {new Date(playbook.generatedAt).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}

