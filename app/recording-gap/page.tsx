'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import ChatAssistant from '../components/ChatAssistant';

export default function Home() {
  const router = useRouter();
  
  // Set default close date to tomorrow
  const getDefaultDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };
  
  const [inputMode, setInputMode] = useState<'address' | 'county'>('address');
  const [address, setAddress] = useState('');
  const [county, setCounty] = useState('san-francisco');
  const [apn, setApn] = useState('');
  const [closeDate, setCloseDate] = useState(getDefaultDate());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [transactionType, setTransactionType] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [loanAmount, setLoanAmount] = useState('');
  const [specialConcerns, setSpecialConcerns] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let countyId = county;

      // If address mode, geocode first
      if (inputMode === 'address') {
        if (!address.trim()) {
          setError('Please enter an address');
          setLoading(false);
          return;
        }

        const geocodeResponse = await fetch('/api/geocode', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ address }),
        });

        if (!geocodeResponse.ok) {
          const data = await geocodeResponse.json();
          const errorMsg = data.error || 'Failed to geocode address';
          const suggestion = data.suggestion ? ` ${data.suggestion}` : '';
          setError(errorMsg + suggestion);
          
          // If it's a timeout, suggest switching to county mode
          if (geocodeResponse.status === 408 || geocodeResponse.status === 500) {
            setTimeout(() => {
              if (confirm('Geocoding is unavailable. Switch to County mode instead?')) {
                setInputMode('county');
                setError('');
              }
            }, 1000);
          }
          
          setLoading(false);
          return;
        }

        const geocodeData = await geocodeResponse.json();
        
        if (!geocodeData.supported) {
          setError(`${geocodeData.county} County is not yet supported. Currently supporting: San Francisco, Los Angeles, and San Diego counties.`);
          setLoading(false);
          return;
        }

        countyId = geocodeData.countyId;
      }

      if (!closeDate) {
        setError('Please select an expected close date');
        setLoading(false);
        return;
      }

      // Navigate to results page
      const params = new URLSearchParams({
        county: countyId,
        closeDate: closeDate,
      });

      if (inputMode === 'address' && address) {
        params.append('address', address);
      } else if (apn) {
        params.append('apn', apn);
      }

      // Add transaction context if provided
      if (transactionType) params.append('transactionType', transactionType);
      if (propertyType) params.append('propertyType', propertyType);
      if (loanAmount) params.append('loanAmount', loanAmount);
      if (specialConcerns) params.append('specialConcerns', specialConcerns);

      router.push(`/results?${params.toString()}`);
    } catch (err) {
      console.error('Error:', err);
      setError('An unexpected error occurred');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-zinc-50 to-blue-50 dark:from-zinc-950 dark:via-black dark:to-zinc-950 flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">📍🔍</div>
          <h1 className="text-5xl font-bold text-zinc-900 dark:text-zinc-50 mb-3">
            Recording Gap Radar
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            California Recording Risk Analysis & Underwriting Playbook Generator
          </p>
          <p className="text-sm text-zinc-500 dark:text-zinc-500 mt-2">
            Quantify gap exposure by county • Generate actionable bringdown playbooks
          </p>
        </div>

        {/* Form */}
        <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 shadow-xl p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Input Mode Toggle */}
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-3">
                Search By:
              </label>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setInputMode('address')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
                    inputMode === 'address'
                      ? 'bg-blue-600 text-white'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  📍 Address
                </button>
                <button
                  type="button"
                  onClick={() => setInputMode('county')}
                  className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
                    inputMode === 'county'
                      ? 'bg-blue-600 text-white'
                      : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                  }`}
                >
                  🏛️ County
                </button>
              </div>
            </div>

            {/* Address Input */}
            {inputMode === 'address' ? (
              <div>
                <label htmlFor="address" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                  Property Address *
                </label>
                <input
                  type="text"
                  id="address"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="123 Main St, San Francisco, CA 94102"
                  className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
                <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-1">
                  Enter a California address to automatically determine the county. 
                  <span className="font-semibold"> Having trouble? Use County mode instead.</span>
                </p>
              </div>
            ) : (
              <>
                {/* County Selector */}
                <div>
                  <label htmlFor="county" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    County *
                  </label>
                  <select
                    id="county"
                    value={county}
                    onChange={(e) => setCounty(e.target.value)}
                    className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="san-francisco">San Francisco County</option>
                    <option value="los-angeles">Los Angeles County</option>
                    <option value="san-diego">San Diego County</option>
                  </select>
                  <p className="text-xs text-zinc-500 dark:text-zinc-500 mt-1">
                    Currently supporting 3 pilot counties
                  </p>
                </div>

                {/* APN (Optional) */}
                <div>
                  <label htmlFor="apn" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                    APN (Optional)
                  </label>
                  <input
                    type="text"
                    id="apn"
                    value={apn}
                    onChange={(e) => setApn(e.target.value)}
                    placeholder="123-456-789"
                    className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 dark:placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </>
            )}

            {/* Expected Close Date */}
            <div>
              <label htmlFor="closeDate" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                Expected Close Date *
              </label>
              <input
                type="date"
                id="closeDate"
                value={closeDate}
                onChange={(e) => setCloseDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {/* Advanced Options */}
            <div className="border-t border-zinc-200 dark:border-zinc-700 pt-6">
              <button
                type="button"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="flex items-center justify-between w-full text-sm font-medium text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100"
              >
                <span>🎯 Advanced Options (AI-Enhanced Playbook)</span>
                <span>{showAdvanced ? '▲' : '▼'}</span>
              </button>
              
              {showAdvanced && (
                <div className="mt-4 space-y-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    Provide transaction details for AI-customized recommendations
                  </p>

                  {/* Transaction Type */}
                  <div>
                    <label htmlFor="transactionType" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      Transaction Type
                    </label>
                    <select
                      id="transactionType"
                      value={transactionType}
                      onChange={(e) => setTransactionType(e.target.value)}
                      className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    >
                      <option value="">Select type...</option>
                      <option value="sale">Sale/Purchase</option>
                      <option value="refinance">Refinance</option>
                      <option value="construction">Construction Loan</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  {/* Property Type */}
                  <div>
                    <label htmlFor="propertyType" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      Property Type
                    </label>
                    <select
                      id="propertyType"
                      value={propertyType}
                      onChange={(e) => setPropertyType(e.target.value)}
                      className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    >
                      <option value="">Select property...</option>
                      <option value="residential">Residential</option>
                      <option value="commercial">Commercial</option>
                      <option value="industrial">Industrial</option>
                      <option value="land">Land/Vacant</option>
                    </select>
                  </div>

                  {/* Loan Amount */}
                  <div>
                    <label htmlFor="loanAmount" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      Loan Amount (Optional)
                    </label>
                    <input
                      type="number"
                      id="loanAmount"
                      value={loanAmount}
                      onChange={(e) => setLoanAmount(e.target.value)}
                      placeholder="500000"
                      className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                  </div>

                  {/* Special Concerns */}
                  <div>
                    <label htmlFor="specialConcerns" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                      Special Concerns
                    </label>
                    <textarea
                      id="specialConcerns"
                      value={specialConcerns}
                      onChange={(e) => setSpecialConcerns(e.target.value)}
                      placeholder="e.g., existing judgments, bankruptcy, mechanics liens..."
                      rows={3}
                      className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 resize-none"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-300 dark:border-red-800 rounded-lg p-4">
                <p className="text-sm text-red-800 dark:text-red-300">
                  ⚠️ {error}
                </p>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 disabled:bg-zinc-400 text-white rounded-lg font-bold text-lg transition-colors flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="animate-spin">⏳</span>
                  Analyzing...
                </>
              ) : (
                <>
                  <span>🔍</span>
                  Analyze Gap Risk
                </>
              )}
            </button>
          </form>

          {/* Info Box */}
          <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-800 rounded-lg">
            <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-200 mb-2">
              What You'll Get:
            </h3>
            <ul className="text-xs text-blue-800 dark:text-blue-300 space-y-1">
              <li>• Real-time gap risk assessment (0-100 score)</li>
              <li>• Recorder office details, hours & constraints</li>
              <li>• eRecording availability & online access status</li>
              <li>• Automated bringdown cadence recommendations</li>
              <li>• Escalation triggers & affidavit templates</li>
              <li>• Exportable underwriting playbook (PDF/Word)</li>
            </ul>
            <p className="text-xs text-blue-700 dark:text-blue-400 mt-3 italic">
              💡 Tip: Use County mode for fastest results (no geocoding required)
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-6 space-y-2">
          <p className="text-sm text-zinc-500 dark:text-zinc-500">
            Pilot version: San Francisco • Los Angeles • San Diego
          </p>
          <a
            href="/admin"
            className="text-xs text-zinc-400 dark:text-zinc-600 hover:text-zinc-600 dark:hover:text-zinc-400"
          >
            Admin Panel →
          </a>
        </div>
      </div>

      {/* AI Chat Assistant */}
      <ChatAssistant />
    </div>
  );
}
