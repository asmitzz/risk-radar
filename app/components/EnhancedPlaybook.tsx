'use client';

import { useEffect, useState } from 'react';
import { Playbook } from '@/lib/types';
import ActionChecklistItem from './ActionChecklistItem';

interface EnhancedPlaybookProps {
  playbook: Playbook;
  transactionContext: {
    transactionType?: string;
    propertyType?: string;
    loanAmount?: string;
    specialConcerns?: string;
  };
}

interface ParsedEnhancements {
  actionPlan: Array<{
    action: string;
    priority: 'critical' | 'important' | 'optional';
    timing: 'now' | 'before-close' | 'day-of' | 'after-recording';
    timingLabel: string;
    duration?: string;
    rationale?: string;
    category?: string;
  }>;
  transactionSpecificRisks?: Array<{
    risk: string;
    mitigation: string;
  }>;
  escalationTriggers?: string[];
  rawText?: string;
}

export default function EnhancedPlaybook({ playbook, transactionContext }: EnhancedPlaybookProps) {
  const [enhancements, setEnhancements] = useState<ParsedEnhancements | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEnhancements = async () => {
      // Only fetch if we have transaction context
      if (!transactionContext || Object.keys(transactionContext).filter(k => transactionContext[k as keyof typeof transactionContext]).length === 0) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // Parse loan amount
        const context = {
          ...transactionContext,
          loanAmount: transactionContext.loanAmount ? parseFloat(transactionContext.loanAmount) : undefined,
          specialConcerns: transactionContext.specialConcerns ? transactionContext.specialConcerns.split(',').map(s => s.trim()) : undefined
        };

        const response = await fetch('/api/ai/enhance-playbook', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            playbook,
            transactionContext: context
          })
        });

        if (!response.ok) {
          throw new Error('Failed to enhance playbook');
        }

        const data = await response.json();
        setEnhancements(data.enhancements);
      } catch (error) {
        console.error('Enhancement error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchEnhancements();
  }, [playbook, transactionContext]);

  // Don't render if no transaction context
  if (!transactionContext || Object.keys(transactionContext).filter(k => transactionContext[k as keyof typeof transactionContext]).length === 0) {
    return null;
  }

  if (loading) {
    return (
      <div className="bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg p-6 mb-8">
        <div className="flex items-center gap-3 mb-3">
          <span className="text-2xl">🎯</span>
          <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50">
            AI-Customized Recommendations
          </h3>
        </div>
        <div className="flex items-center gap-2 text-zinc-600 dark:text-zinc-400">
          <div className="animate-spin text-xl">⚙️</div>
          <span className="text-sm">AI is analyzing your transaction details...</span>
        </div>
      </div>
    );
  }

  if (!enhancements) {
    return null;
  }

  // Group actions by timing
  const groupedActions = {
    now: enhancements.actionPlan.filter(a => a.timing === 'now'),
    'before-close': enhancements.actionPlan.filter(a => a.timing === 'before-close'),
    'day-of': enhancements.actionPlan.filter(a => a.timing === 'day-of'),
    'after-recording': enhancements.actionPlan.filter(a => a.timing === 'after-recording')
  };

  const timingLabels = {
    now: '🔴 DO NOW',
    'before-close': '🟡 BEFORE CLOSE',
    'day-of': '🟢 DAY OF RECORDING',
    'after-recording': '🔵 AFTER RECORDING'
  };

  return (
    <div className="bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 border-2 border-purple-300 dark:border-purple-700 rounded-lg p-6 shadow-lg mb-8 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <span className="text-3xl">🎯</span>
        <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
          AI-Customized Action Plan
        </h3>
        <span className="text-xs px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full font-medium">
          Transaction-Specific
        </span>
      </div>

      {/* Transaction Context Summary */}
      <div className="p-4 bg-white dark:bg-zinc-900 rounded-lg border border-purple-200 dark:border-purple-800">
        <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-2 flex items-center gap-2">
          <span>📋</span>
          <span>Your Transaction Details:</span>
        </p>
        <div className="flex flex-wrap gap-2 text-xs">
          {transactionContext.transactionType && (
            <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded">
              {transactionContext.transactionType}
            </span>
          )}
          {transactionContext.propertyType && (
            <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded">
              {transactionContext.propertyType}
            </span>
          )}
          {transactionContext.loanAmount && (
            <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded">
              ${parseFloat(transactionContext.loanAmount).toLocaleString()}
            </span>
          )}
          {transactionContext.specialConcerns && (
            <span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded">
              Special Concerns
            </span>
          )}
        </div>
      </div>

      {/* Action Plan by Timing */}
      <div className="space-y-5">
        {Object.entries(groupedActions).map(([timing, actions]) => {
          if (actions.length === 0) return null;
          
          return (
            <div key={timing}>
              <h4 className="text-sm font-bold text-zinc-800 dark:text-zinc-200 mb-3 flex items-center gap-2">
                {timingLabels[timing as keyof typeof timingLabels]}
              </h4>
              <div className="space-y-2">
                {actions.map((action, index) => (
                  <ActionChecklistItem
                    key={index}
                    action={action.action}
                    priority={action.priority}
                    timing={action.timingLabel}
                    duration={action.duration}
                    rationale={action.rationale}
                    category={action.category}
                  />
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Transaction-Specific Risks */}
      {enhancements.transactionSpecificRisks && enhancements.transactionSpecificRisks.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
          <h4 className="text-sm font-semibold text-zinc-700 dark:text-zinc-300 mb-3 flex items-center gap-2">
            <span>⚠️</span>
            <span>Transaction-Specific Risks</span>
          </h4>
          <div className="space-y-3">
            {enhancements.transactionSpecificRisks.map((risk, index) => (
              <div key={index} className="p-3 bg-yellow-50 dark:bg-yellow-950/30 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <div className="font-medium text-sm text-zinc-900 dark:text-zinc-100 mb-1">
                  {risk.risk}
                </div>
                <div className="text-xs text-zinc-600 dark:text-zinc-400">
                  <span className="font-semibold">Mitigation:</span> {risk.mitigation}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Escalation Triggers */}
      {enhancements.escalationTriggers && enhancements.escalationTriggers.length > 0 && (
        <div className="bg-white dark:bg-zinc-900 rounded-lg p-4 border border-red-200 dark:border-red-800">
          <h4 className="text-sm font-semibold text-red-700 dark:text-red-300 mb-3 flex items-center gap-2">
            <span>🚨</span>
            <span>Escalation Triggers</span>
          </h4>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-2">
            Escalate to senior underwriter if any of these occur:
          </p>
          <ul className="space-y-2">
            {enhancements.escalationTriggers.map((trigger, index) => (
              <li key={index} className="flex items-start gap-2 text-sm text-zinc-800 dark:text-zinc-200">
                <span className="text-red-500 flex-shrink-0">•</span>
                <span>{trigger}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Footer */}
      <div className="pt-4 border-t border-purple-200 dark:border-purple-800">
        <p className="text-xs text-zinc-500 dark:text-zinc-400 italic">
          💡 These customized recommendations supplement the standard playbook based on your specific transaction details.
          Check off items as you complete them to track your progress.
        </p>
      </div>
    </div>
  );
}

