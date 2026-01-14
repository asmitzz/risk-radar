'use client';

import { RiskScore } from '@/lib/types';

interface RiskMeterProps {
  riskScore: RiskScore;
}

export default function RiskMeter({ riskScore }: RiskMeterProps) {
  const { overall, factors, level } = riskScore;

  // Color based on risk level
  const getColor = () => {
    if (level === 'low') return '#10b981'; // green
    if (level === 'medium') return '#f59e0b'; // yellow/amber
    return '#ef4444'; // red
  };

  const color = getColor();
  const percentage = overall;

  // Calculate SVG arc
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <h2 className="text-2xl font-bold mb-6 text-zinc-900 dark:text-zinc-50">
        Gap Risk Meter
      </h2>

      <div className="flex flex-col items-center">
        {/* SVG Gauge */}
        <div className="relative w-64 h-64 mb-4">
          <svg className="transform -rotate-90" width="256" height="256">
            {/* Background circle */}
            <circle
              cx="128"
              cy="128"
              r={radius}
              stroke="#e5e7eb"
              strokeWidth="20"
              fill="none"
              className="dark:stroke-zinc-700"
            />
            {/* Progress circle */}
            <circle
              cx="128"
              cy="128"
              r={radius}
              stroke={color}
              strokeWidth="20"
              fill="none"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              strokeLinecap="round"
              className="transition-all duration-1000 ease-out"
            />
          </svg>
          
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-5xl font-bold" style={{ color }}>
              {overall}
            </div>
            <div className="text-sm text-zinc-500 dark:text-zinc-400">
              out of 100
            </div>
            <div className="text-lg font-semibold mt-1 capitalize" style={{ color }}>
              {level} Risk
            </div>
          </div>
        </div>

        {/* Risk level indicator */}
        <div className="w-full mb-6">
          <div className="flex justify-between text-xs text-zinc-600 dark:text-zinc-400 mb-1">
            <span>Low</span>
            <span>Medium</span>
            <span>High</span>
          </div>
          <div className="h-2 rounded-full bg-gradient-to-r from-green-500 via-yellow-500 to-red-500"></div>
        </div>

        {/* Risk Factors Breakdown */}
        <div className="w-full space-y-3">
          <h3 className="font-semibold text-sm text-zinc-700 dark:text-zinc-300 mb-3">
            Risk Factors Contributing to Score:
          </h3>
          {factors.map((factor, index) => (
            <div 
              key={index}
              className="border-l-4 pl-3 py-2"
              style={{ borderColor: factor.impact > 0 ? '#ef4444' : '#10b981' }}
            >
              <div className="flex justify-between items-start mb-1">
                <span className="font-medium text-sm text-zinc-900 dark:text-zinc-100">
                  {factor.name}
                </span>
                <span 
                  className="text-sm font-bold"
                  style={{ color: factor.impact > 0 ? '#ef4444' : '#10b981' }}
                >
                  {factor.impact > 0 ? '+' : ''}{factor.impact}
                </span>
              </div>
              <p className="text-xs text-zinc-600 dark:text-zinc-400">
                {factor.description}
              </p>
            </div>
          ))}
        </div>

        {/* Timestamp */}
        <div className="w-full mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-700">
          <p className="text-xs text-zinc-500 dark:text-zinc-400 text-center">
            Calculated at {new Date(riskScore.calculatedAt).toLocaleString()}
          </p>
        </div>
      </div>
    </div>
  );
}

