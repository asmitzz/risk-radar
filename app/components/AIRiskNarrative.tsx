'use client';

import { useEffect, useState } from 'react';
import { County, RiskScore } from '@/lib/types';
import RiskBadge from './RiskBadge';
import TimelineProgress from './TimelineProgress';
import FactorCard from './FactorCard';

interface AIRiskNarrativeProps {
  county: County;
  riskScore: RiskScore;
  closeDate: string;
}

interface ParsedNarrative {
  riskLevel: 'HIGH' | 'MEDIUM' | 'LOW';
  riskScore: number;
  summary: string;
  keyFactors: Array<{
    factor: string;
    impact: 'high' | 'medium' | 'low';
    description: string;
    icon?: string;
  }>;
  timeline: Array<{
    stage: string;
    status: 'pending' | 'at-risk' | 'completed';
    estimatedDays: number;
    notes?: string;
  }>;
  recommendations: Array<{
    action: string;
    timing: string;
    rationale: string;
  }>;
  rawText?: string;
}

export default function AIRiskNarrative({ county, riskScore, closeDate }: AIRiskNarrativeProps) {
  const [narrative, setNarrative] = useState<ParsedNarrative | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const generateNarrative = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch('/api/ai/narrative', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            county,
            riskScore,
            closeDate
          })
        });

        if (!response.ok) {
          throw new Error('Failed to generate narrative');
        }

        const data = await response.json();
        setNarrative(data.narrative);
      } catch (err) {
        console.error('Narrative error:', err);
        setError('Unable to generate AI narrative');
      } finally {
        setLoading(false);
      }
    };

    generateNarrative();
  }, [county, riskScore, closeDate]);

  if (loading) {
    return (
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border border-blue-200 dark:border-blue-800 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">🤖</span>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            AI Risk Analysis
          </h3>
        </div>
        <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
          <div className="animate-spin text-xl">⚙️</div>
          <span className="text-sm">AI is analyzing your gap risk...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-6">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">⚠️</span>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            AI Analysis Unavailable
          </h3>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {error}. The standard risk assessment is still available below.
        </p>
      </div>
    );
  }

  if (!narrative) {
    return null;
  }

  return (
    <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20 border-2 border-blue-300 dark:border-blue-700 rounded-lg p-6 shadow-lg space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <span className="text-3xl">🤖</span>
          <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
            AI Risk Analysis
          </h3>
          <span className="text-xs px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full font-medium">
            GPT-4.1 Powered
          </span>
        </div>
        <RiskBadge level={narrative.riskLevel} score={narrative.riskScore} size="md" />
      </div>

      {/* Executive Summary */}
      {narrative.summary && (
        <div className="bg-white dark:bg-zinc-900 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
          <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-2">
            <span>📊</span>
            <span>Executive Summary</span>
          </h4>
          <p className="text-base text-zinc-900 dark:text-zinc-100 leading-relaxed">
            {narrative.summary}
          </p>
        </div>
      )}

      {/* Recording Timeline */}
      {narrative.timeline && narrative.timeline.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 rounded-lg p-5 border border-blue-200 dark:border-blue-800">
          <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-4 flex items-center gap-2">
            <span>⏱️</span>
            <span>Recording Process Timeline</span>
          </h4>
          <TimelineProgress stages={narrative.timeline} />
        </div>
      )}

      {/* Key Risk Factors */}
      {narrative.keyFactors && narrative.keyFactors.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 flex items-center gap-2">
            <span>⚠️</span>
            <span>Key Risk Factors</span>
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {narrative.keyFactors.map((factor, index) => (
              <FactorCard
                key={index}
                factor={factor.factor}
                impact={factor.impact}
                description={factor.description}
                icon={factor.icon}
              />
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      {narrative.recommendations && narrative.recommendations.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
          <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3 flex items-center gap-2">
            <span>💡</span>
            <span>Recommended Actions</span>
          </h4>
          <div className="space-y-3">
            {narrative.recommendations.map((rec, index) => (
              <div key={index} className="flex gap-3 p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                <span className="text-xl flex-shrink-0">✓</span>
                <div className="flex-1">
                  <div className="font-medium text-sm text-zinc-900 dark:text-zinc-100">
                    {rec.action}
                  </div>
                  <div className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                    <span className="font-semibold">When:</span> {rec.timing}
                  </div>
                  {rec.rationale && (
                    <div className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                      <span className="font-semibold">Why:</span> {rec.rationale}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="pt-4 border-t border-blue-200 dark:border-blue-800">
        <p className="text-xs text-zinc-500 dark:text-zinc-400 italic">
          💡 This AI-generated analysis complements the detailed metrics below. 
          Always verify recommendations with senior underwriters for high-risk transactions.
        </p>
      </div>
    </div>
  );
}

