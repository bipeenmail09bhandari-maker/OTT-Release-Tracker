
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { fetchOTTReleasesFromAI, fetchUnifiedPredictions, getDateRangeLabel } from './services/geminiService';
import { enrichReleasesWithTMDB } from './services/tmdbService';
import ReleaseTable from './components/ReleaseTable';
import Filters from './components/Filters';
import PredictionDashboard from './components/PredictionDashboard';
import { FetchState, FilterState, ViewMode } from './types';

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('week');
  const [currentDate, setCurrentDate] = useState(new Date());

  const [fetchState, setFetchState] = useState<FetchState>({
    loading: false,
    enriching: false,
    error: null,
    data: [],
    predictions: [],
    searchTrends: [],
    sources: [],
  });

  const [filters, setFilters] = useState<FilterState>({
    platform: '',
    category: '',
    language: '',
  });

  const handleDateChange = (direction: 'next' | 'prev') => {
    const newDate = new Date(currentDate);
    if (viewMode === 'week') {
        newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    } else if (viewMode === 'month') {
        newDate.setMonth(newDate.getMonth() + (direction === 'next' ? 1 : -1));
    } else if (viewMode === 'year') {
        newDate.setFullYear(newDate.getFullYear() + (direction === 'next' ? 1 : -1));
    }
    setCurrentDate(newDate);
  };

  const switchToPrediction = () => {
      setViewMode('prediction');
      setCurrentDate(new Date());
  };

  const fetchData = useCallback(async () => {
    setFetchState(prev => ({ ...prev, loading: true, error: null, data: [], enriching: false }));
    try {
      if (viewMode === 'prediction') {
          const { predictions, trends, sources } = await fetchUnifiedPredictions();
           setFetchState(prev => ({
              ...prev,
              loading: false,
              predictions,
              searchTrends: trends,
              sources,
              enriching: false
            }));
      } else {
          const { releases, sources } = await fetchOTTReleasesFromAI(currentDate, viewMode);
          
          setFetchState(prev => ({
            ...prev,
            loading: false,
            data: releases,
            sources,
            enriching: true, 
          }));

          try {
            const enrichedReleases = await enrichReleasesWithTMDB(releases);
            setFetchState(prev => ({
                ...prev,
                data: enrichedReleases,
                enriching: false
            }));
          } catch (tmdbErr) {
              console.error("TMDB Enrichment failed", tmdbErr);
              setFetchState(prev => ({ ...prev, enriching: false }));
          }
      }
    } catch (err: any) {
      setFetchState(prev => ({
        ...prev,
        loading: false,
        enriching: false,
        error: err.message || "Failed to fetch data. Please try again.",
      }));
    }
  }, [currentDate, viewMode]);

  useEffect(() => {
    fetchData();
  }, [currentDate, viewMode]);

  const filteredData = useMemo(() => {
    return fetchState.data.filter(item => {
      const matchesPlatform = filters.platform ? item.platform.toLowerCase().includes(filters.platform.toLowerCase()) : true;
      const matchesCategory = filters.category ? item.category === filters.category : true;
      const matchesLanguage = filters.language ? item.language.toLowerCase().includes(filters.language.toLowerCase()) : true;
      return matchesPlatform && matchesCategory && matchesLanguage;
    });
  }, [fetchState.data, filters]);

  const uniquePlatforms = useMemo(() => {
    const platforms = new Set(fetchState.data.map(d => d.platform));
    return Array.from(platforms).sort();
  }, [fetchState.data]);

  const downloadCSV = () => {
    if (fetchState.data.length === 0) return;
    const headers = ["Week", "PLATFORM", "Category", "Title", "Genre", "Language", "Release Date", "TMDB Rating"];
    const rows = fetchState.data.map(item => [
      item.week, item.platform, item.category, `"${item.title}"`, `"${item.genre}"`, item.language, item.releaseDate, item.tmdbRating || ""
    ]);
    const csvContent = [headers.join(","), ...rows.map(row => row.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `OTT_Tracker_${viewMode}.csv`;
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-gray-100 font-sans pb-12">
      <header className="sticky top-0 z-30 bg-[#0b0b0b]/90 backdrop-blur-md border-b border-gray-800">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
             <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-800 rounded-xl flex items-center justify-center shadow-lg">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" /></svg>
             </div>
             <div>
                <h1 className="text-xl font-bold text-white tracking-tight">OTT Tracker Pro</h1>
                <p className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">AI Prediction Engine</p>
             </div>
          </div>

          <div className="flex bg-[#1f1f1f] rounded-xl p-1 border border-gray-800 overflow-x-auto shadow-inner">
             <button onClick={() => setViewMode('week')} className={`px-5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${viewMode === 'week' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-white'}`}>WEEK</button>
             <button onClick={() => setViewMode('month')} className={`px-5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${viewMode === 'month' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-white'}`}>MONTH</button>
             <button onClick={() => setViewMode('year')} className={`px-5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${viewMode === 'year' ? 'bg-gray-700 text-white' : 'text-gray-500 hover:text-white'}`}>YEAR</button>
             <button onClick={() => setViewMode('upcoming')} className={`px-5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${viewMode === 'upcoming' ? 'bg-purple-900/50 text-purple-200' : 'text-gray-500 hover:text-white'}`}>UPCOMING</button>
             <button onClick={switchToPrediction} className={`ml-1 px-5 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${viewMode === 'prediction' ? 'bg-blue-900 text-white' : 'text-blue-400 hover:text-white bg-blue-900/10'}`}>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                PREDICTIONS
             </button>
          </div>
          
          <div className="flex items-center gap-3">
              {['week', 'month', 'year'].includes(viewMode) && (
                  <div className="flex items-center bg-[#1f1f1f] rounded-xl p-1 border border-gray-800">
                      <button onClick={() => handleDateChange('prev')} className="p-1.5 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                      </button>
                      <span className="px-4 text-[10px] font-black uppercase text-gray-400 min-w-[120px] text-center">{getDateRangeLabel(currentDate, viewMode)}</span>
                      <button onClick={() => handleDateChange('next')} className="p-1.5 hover:bg-gray-700 rounded-lg text-gray-400 hover:text-white transition-colors">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                      </button>
                  </div>
              )}
              <button onClick={fetchData} disabled={fetchState.loading} className={`p-2.5 rounded-xl border border-gray-700 text-gray-400 hover:text-white hover:bg-gray-800 transition-all ${fetchState.loading ? 'animate-spin opacity-50' : ''}`}>
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {fetchState.loading && (
             <div className="flex flex-col items-center justify-center min-h-[400px] gap-4">
                 <div className="w-12 h-12 border-4 border-blue-900 border-t-blue-400 rounded-full animate-spin"></div>
                 <div className="text-center">
                    <p className="text-xl font-bold text-white mb-1">
                        {viewMode === 'prediction' ? 'Aggregating Market Intelligence...' : 'Syncing Global Databases...'}
                    </p>
                    <p className="text-sm text-gray-500 uppercase tracking-widest font-black">AI is scanning YouTube, Instagram & Search Data</p>
                 </div>
             </div>
        )}

        {!fetchState.loading && viewMode === 'prediction' && (
            <PredictionDashboard 
                predictions={fetchState.predictions} 
                trends={fetchState.searchTrends}
            />
        )}

        {!fetchState.loading && viewMode !== 'prediction' && (
            <>
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
                    <div className="flex-1">
                        <Filters filters={filters} setFilters={setFilters} platforms={uniquePlatforms} />
                    </div>
                    <button onClick={downloadCSV} className="flex items-center gap-2 px-6 py-2.5 bg-emerald-900/20 border border-emerald-800 text-emerald-400 hover:bg-emerald-900/40 rounded-xl text-xs font-black uppercase tracking-widest transition-all">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                        Export CSV
                    </button>
                </div>
                <ReleaseTable data={filteredData} />
            </>
        )}
      </main>
    </div>
  );
}
