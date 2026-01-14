'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { AnalysisResult } from '@/lib/types';
import RiskMeter from '../components/RiskMeter';
import RecorderInfo from '../components/RecorderInfo';
import Playbook from '../components/Playbook';
import ExportButton from '../components/ExportButton';
import ChatAssistant from '../components/ChatAssistant';
import AIRiskNarrative from '../components/AIRiskNarrative';
import EnhancedPlaybook from '../components/EnhancedPlaybook';
import Link from 'next/link';

export default function ResultsPage() {
  const searchParams = useSearchParams();
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        const county = searchParams.get('county');
        const closeDate = searchParams.get('closeDate');
        const address = searchParams.get('address');

        if (!county || !closeDate) {
          setError('Missing required parameters');
          setLoading(false);
          return;
        }

        const response = await fetch('/api/analyze', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            county,
            expectedCloseDate: closeDate,
            address: address || undefined,
          }),
        });

        if (!response.ok) {
          throw new Error('Analysis failed');
        }

        const data = await response.json();
        setResult(data);
      } catch (err) {
        console.error('Error:', err);
        setError('Failed to load analysis results');
      } finally {
        setLoading(false);
      }
    };

    fetchResults();
  }, [searchParams]);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin text-6xl mb-4">⚙️</div>
          <p className="text-xl text-zinc-600 dark:text-zinc-400">
            Analyzing gap risk...
          </p>
        </div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-zinc-900 border border-red-300 dark:border-red-800 rounded-lg p-6 text-center">
          <div className="text-5xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-red-600 dark:text-red-400 mb-2">
            Analysis Error
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400 mb-4">
            {error || 'Unable to load results'}
          </p>
          <Link
            href="/"
            className="inline-block px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
          >
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const address = searchParams.get('address');

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-8 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/"
            className="text-sm text-blue-600 dark:text-blue-400 hover:underline mb-4 inline-block"
          >
            ← Back to Search
          </Link>
          
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                Recording Gap Analysis
              </h1>
              <p className="text-lg text-zinc-600 dark:text-zinc-400">
                {result.county.name} County, California
              </p>
              {address && (
                <p className="text-sm text-zinc-500 dark:text-zinc-500">
                  {address}
                </p>
              )}
            </div>
            
            <ExportButton 
              playbook={result.playbook}
              county={result.county.name}
              address={address || undefined}
            />
          </div>
        </div>

        {/* Risk Summary Banner */}
        <div className={`mb-8 p-6 rounded-lg border-2 ${
          result.riskScore.level === 'low' 
            ? 'bg-green-50 dark:bg-green-950/20 border-green-300 dark:border-green-800'
            : result.riskScore.level === 'medium'
            ? 'bg-yellow-50 dark:bg-yellow-950/20 border-yellow-300 dark:border-yellow-800'
            : 'bg-red-50 dark:bg-red-950/20 border-red-300 dark:border-red-800'
        }`}>
          <div className="flex items-center gap-4">
            <div className="text-5xl">
              {result.riskScore.level === 'low' ? '✅' : 
               result.riskScore.level === 'medium' ? '⚠️' : '🚨'}
            </div>
            <div>
              <h2 className="text-2xl font-bold capitalize text-zinc-900 dark:text-zinc-100">
                {result.riskScore.level} Gap Risk Detected
              </h2>
              <p className="text-zinc-700 dark:text-zinc-300 mt-1">
                {result.riskScore.level === 'low' && 'Standard underwriting procedures are sufficient for this transaction.'}
                {result.riskScore.level === 'medium' && 'Enhanced monitoring and verification recommended during gap period.'}
                {result.riskScore.level === 'high' && 'Immediate action required. Consider additional protections and senior underwriter review.'}
              </p>
            </div>
          </div>
        </div>

        {/* AI Risk Narrative */}
        <div className="mb-8">
          <AIRiskNarrative 
            county={result.county}
            riskScore={result.riskScore}
            closeDate={searchParams.get('closeDate') || ''}
          />
        </div>

        {/* Enhanced Playbook */}
        <EnhancedPlaybook 
          playbook={result.playbook}
          transactionContext={{
            transactionType: searchParams.get('transactionType') || undefined,
            propertyType: searchParams.get('propertyType') || undefined,
            loanAmount: searchParams.get('loanAmount') || undefined,
            specialConcerns: searchParams.get('specialConcerns') || undefined
          }}
        />

        {/* Three-Panel Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Panel 1: Recorder Reality Check */}
          <div className="lg:col-span-1">
            <RecorderInfo 
              county={result.county}
              dataFreshness={result.dataFreshness}
            />
          </div>

          {/* Panel 2: Risk Meter */}
          <div className="lg:col-span-1">
            <RiskMeter riskScore={result.riskScore} />
          </div>

          {/* Panel 3: Playbook */}
          <div className="lg:col-span-1">
            <Playbook playbook={result.playbook} />
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-zinc-500 dark:text-zinc-500">
          <p>
            This analysis is based on publicly available information and should be used as guidance only.
          </p>
          <p className="mt-1">
            Always verify current recording office status before closing.
          </p>
        </div>
      </div>

      {/* AI Chat Assistant */}
      <ChatAssistant 
        context={{
          county: result.county.name,
          riskScore: result.riskScore.overall
        }}
      />
    </div>
  );
}

