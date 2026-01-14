'use client';

import { useState, useEffect } from 'react';
import { County, Report } from '@/lib/types';
import Link from 'next/link';

const ADMIN_PASSWORD = 'gap2024';

export default function AdminPanel() {
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState('');
  const [counties, setCounties] = useState<County[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedCounty, setSelectedCounty] = useState<County | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [scraping, setScraping] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (authenticated) {
      loadData();
    }
  }, [authenticated]);

  const loadData = async () => {
    try {
      // Load counties
      const countiesRes = await fetch('/api/admin/counties');
      const countiesData = await countiesRes.json();
      setCounties(countiesData);

      // Load reports
      const reportsRes = await fetch('/api/admin/reports');
      const reportsData = await reportsRes.json();
      setReports(reportsData);
    } catch (error) {
      console.error('Failed to load data:', error);
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === ADMIN_PASSWORD) {
      setAuthenticated(true);
      setMessage('');
    } else {
      setMessage('Invalid password');
    }
  };

  const handleEdit = (county: County) => {
    setSelectedCounty({ ...county });
    setEditMode(true);
  };

  const handleSave = async () => {
    if (!selectedCounty) return;

    try {
      const response = await fetch('/api/admin/counties', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(selectedCounty)
      });

      if (response.ok) {
        setMessage('County updated successfully');
        setEditMode(false);
        setSelectedCounty(null);
        loadData();
      } else {
        setMessage('Failed to update county');
      }
    } catch (error) {
      console.error('Save error:', error);
      setMessage('Error saving changes');
    }
  };

  const handleScrape = async (countyId: string) => {
    setScraping(true);
    setMessage('Scraping county data...');

    try {
      const response = await fetch('/api/admin/scrape', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ countyId })
      });

      const data = await response.json();
      
      if (response.ok) {
        setMessage(`Scrape complete: ${data.message}`);
        loadData();
      } else {
        setMessage(`Scrape failed: ${data.error}`);
      }
    } catch (error) {
      console.error('Scrape error:', error);
      setMessage('Error running scraper');
    } finally {
      setScraping(false);
    }
  };

  if (!authenticated) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-black flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-8">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-6 text-center">
            🔐 Admin Panel
          </h1>
          
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
                Password
              </label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter admin password"
                autoFocus
              />
            </div>

            {message && (
              <div className="bg-red-50 dark:bg-red-950/20 border border-red-300 dark:border-red-800 rounded-lg p-3">
                <p className="text-sm text-red-800 dark:text-red-300">{message}</p>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
            >
              Login
            </button>
          </form>

          <div className="mt-6 text-center">
            <Link href="/" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">
              ← Back to Home
            </Link>
          </div>

          <div className="mt-4 p-3 bg-zinc-100 dark:bg-zinc-800 rounded text-xs text-zinc-600 dark:text-zinc-400 text-center">
            POC Demo Password: gap2024
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
              Admin Panel
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">
              Manage county data and scraper operations
            </p>
          </div>
          <Link
            href="/"
            className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 rounded-lg font-medium transition-colors"
          >
            ← Back to Home
          </Link>
        </div>

        {/* Message */}
        {message && (
          <div className={`mb-6 p-4 rounded-lg ${
            message.includes('success') || message.includes('complete')
              ? 'bg-green-50 dark:bg-green-950/20 border border-green-300 dark:border-green-800 text-green-800 dark:text-green-300'
              : 'bg-blue-50 dark:bg-blue-950/20 border border-blue-300 dark:border-blue-800 text-blue-800 dark:text-blue-300'
          }`}>
            {message}
          </div>
        )}

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Counties List */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-6">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-4">
              Counties
            </h2>

            <div className="space-y-4">
              {counties.map((county) => (
                <div
                  key={county.id}
                  className="border border-zinc-200 dark:border-zinc-700 rounded-lg p-4"
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                      {county.name}
                    </h3>
                    <span className={`text-xs px-2 py-1 rounded ${
                      new Date().getTime() - new Date(county.lastUpdated).getTime() < 24 * 60 * 60 * 1000
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                    }`}>
                      {Math.floor((new Date().getTime() - new Date(county.lastUpdated).getTime()) / (1000 * 60 * 60))}h old
                    </span>
                  </div>

                  <div className="text-sm text-zinc-600 dark:text-zinc-400 space-y-1 mb-3">
                    <p>Recording Delay: {county.recordingDelay.averageDays} days</p>
                    <p>eRecording: {county.eRecording.supported ? '✓ Yes' : '✗ No'}</p>
                    <p>Online Access: {county.onlineAccess.available ? '✓ Yes' : '✗ No'}</p>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleEdit(county)}
                      className="px-3 py-1 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded transition-colors"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleScrape(county.id)}
                      disabled={scraping}
                      className="px-3 py-1 text-sm bg-green-600 hover:bg-green-700 disabled:bg-zinc-400 text-white rounded transition-colors"
                    >
                      {scraping ? 'Scraping...' : 'Scrape'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Edit Form or Recent Reports */}
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg p-6">
            {editMode && selectedCounty ? (
              <>
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-4">
                  Edit {selectedCounty.name}
                </h2>

                <div className="space-y-4 max-h-[600px] overflow-y-auto">
                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Recording Delay (days)
                    </label>
                    <input
                      type="number"
                      value={selectedCounty.recordingDelay.averageDays}
                      onChange={(e) => setSelectedCounty({
                        ...selectedCounty,
                        recordingDelay: {
                          ...selectedCounty.recordingDelay,
                          averageDays: parseInt(e.target.value) || 0
                        }
                      })}
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Delay Description
                    </label>
                    <textarea
                      value={selectedCounty.recordingDelay.description}
                      onChange={(e) => setSelectedCounty({
                        ...selectedCounty,
                        recordingDelay: {
                          ...selectedCounty.recordingDelay,
                          description: e.target.value
                        }
                      })}
                      rows={3}
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                      Office Hours
                    </label>
                    <input
                      type="text"
                      value={selectedCounty.recorderOffice.hours}
                      onChange={(e) => setSelectedCounty({
                        ...selectedCounty,
                        recorderOffice: {
                          ...selectedCounty.recorderOffice,
                          hours: e.target.value
                        }
                      })}
                      className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                    />
                  </div>

                  <div>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={selectedCounty.eRecording.supported}
                        onChange={(e) => setSelectedCounty({
                          ...selectedCounty,
                          eRecording: {
                            ...selectedCounty.eRecording,
                            supported: e.target.checked
                          }
                        })}
                        className="rounded"
                      />
                      <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        eRecording Supported
                      </span>
                    </label>
                  </div>

                  {selectedCounty.eRecording.supported && (
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                        eRecording Vendor
                      </label>
                      <input
                        type="text"
                        value={selectedCounty.eRecording.vendor || ''}
                        onChange={(e) => setSelectedCounty({
                          ...selectedCounty,
                          eRecording: {
                            ...selectedCounty.eRecording,
                            vendor: e.target.value
                          }
                        })}
                        className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                      />
                    </div>
                  )}

                  <div>
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={selectedCounty.onlineAccess.available}
                        onChange={(e) => setSelectedCounty({
                          ...selectedCounty,
                          onlineAccess: {
                            ...selectedCounty.onlineAccess,
                            available: e.target.checked
                          }
                        })}
                        className="rounded"
                      />
                      <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        Online Document Access Available
                      </span>
                    </label>
                  </div>

                  {selectedCounty.onlineAccess.available && (
                    <div>
                      <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-1">
                        Online Portal URL
                      </label>
                      <input
                        type="url"
                        value={selectedCounty.onlineAccess.url || ''}
                        onChange={(e) => setSelectedCounty({
                          ...selectedCounty,
                          onlineAccess: {
                            ...selectedCounty.onlineAccess,
                            url: e.target.value
                          }
                        })}
                        className="w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-lg bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100"
                      />
                    </div>
                  )}

                  <div className="flex gap-2 pt-4">
                    <button
                      onClick={handleSave}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                      Save Changes
                    </button>
                    <button
                      onClick={() => {
                        setEditMode(false);
                        setSelectedCounty(null);
                      }}
                      className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 hover:bg-zinc-300 dark:hover:bg-zinc-700 text-zinc-900 dark:text-zinc-100 rounded-lg font-medium transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50 mb-4">
                  Recent Reports
                </h2>

                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {reports.length === 0 ? (
                    <p className="text-zinc-500 dark:text-zinc-500 text-sm">
                      No reports generated yet
                    </p>
                  ) : (
                    reports.map((report) => (
                      <div
                        key={report.id}
                        className="border border-zinc-200 dark:border-zinc-700 rounded-lg p-3"
                      >
                        <div className="flex justify-between items-start mb-1">
                          <span className="font-semibold text-sm text-zinc-900 dark:text-zinc-100">
                            {report.county}
                          </span>
                          <span className={`text-xs px-2 py-1 rounded ${
                            report.riskScore <= 30
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : report.riskScore <= 60
                              ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                              : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                          }`}>
                            {report.riskScore}/100
                          </span>
                        </div>
                        {report.address && (
                          <p className="text-xs text-zinc-600 dark:text-zinc-400 mb-1">
                            {report.address}
                          </p>
                        )}
                        <p className="text-xs text-zinc-500 dark:text-zinc-500">
                          {new Date(report.timestamp).toLocaleString()}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

