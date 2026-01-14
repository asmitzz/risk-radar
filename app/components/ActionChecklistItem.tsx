'use client';

import { useState } from 'react';

interface ActionChecklistItemProps {
  action: string;
  priority: 'critical' | 'important' | 'optional';
  timing: string;
  duration?: string;
  rationale?: string;
  category?: string;
  defaultChecked?: boolean;
}

export default function ActionChecklistItem({
  action,
  priority,
  timing,
  duration,
  rationale,
  category,
  defaultChecked = false
}: ActionChecklistItemProps) {
  const [checked, setChecked] = useState(defaultChecked);
  const [expanded, setExpanded] = useState(false);

  const priorityConfig = {
    critical: {
      icon: '🔴',
      bg: 'bg-red-50',
      border: 'border-red-300',
      badge: 'bg-red-100 text-red-800',
      hoverBg: 'hover:bg-red-100'
    },
    important: {
      icon: '🟡',
      bg: 'bg-yellow-50',
      border: 'border-yellow-300',
      badge: 'bg-yellow-100 text-yellow-800',
      hoverBg: 'hover:bg-yellow-100'
    },
    optional: {
      icon: '🟢',
      bg: 'bg-green-50',
      border: 'border-green-300',
      badge: 'bg-green-100 text-green-800',
      hoverBg: 'hover:bg-green-100'
    }
  };

  const categoryIcons: Record<string, string> = {
    documentation: '📄',
    communication: '📞',
    search: '🔍',
    recording: '📝',
    monitoring: '👁️'
  };

  const config = priorityConfig[priority];

  return (
    <div className={`border-2 rounded-lg ${config.border} ${checked ? 'bg-gray-50 opacity-75' : config.bg} transition-all`}>
      <div 
        className={`p-4 cursor-pointer ${config.hoverBg} transition-colors`}
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start gap-3">
          {/* Checkbox */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              setChecked(!checked);
            }}
            className="flex-shrink-0 mt-0.5"
          >
            <div className={`w-6 h-6 rounded border-2 ${checked ? 'bg-blue-500 border-blue-600' : 'bg-white border-gray-300'} flex items-center justify-center transition-colors`}>
              {checked && <span className="text-white text-sm font-bold">✓</span>}
            </div>
          </button>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2 mb-2">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-lg">{config.icon}</span>
                {category && categoryIcons[category] && (
                  <span className="text-base">{categoryIcons[category]}</span>
                )}
                <span className={`font-semibold text-sm ${checked ? 'line-through text-gray-500' : 'text-gray-900'}`}>
                  {action}
                </span>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-medium uppercase whitespace-nowrap ${config.badge}`}>
                {priority}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs text-gray-600 flex-wrap">
              <span className="flex items-center gap-1">
                <span>⏰</span>
                <span>{timing}</span>
              </span>
              {duration && (
                <span className="flex items-center gap-1">
                  <span>⏱️</span>
                  <span>{duration}</span>
                </span>
              )}
              {rationale && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setExpanded(!expanded);
                  }}
                  className="text-blue-600 hover:text-blue-800 font-medium"
                >
                  {expanded ? '▼ Less' : '▶ Why?'}
                </button>
              )}
            </div>

            {/* Expanded Rationale */}
            {expanded && rationale && (
              <div className="mt-3 pt-3 border-t border-gray-200">
                <p className="text-sm text-gray-700 leading-relaxed">
                  <span className="font-semibold text-gray-900">Why this matters:</span> {rationale}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

