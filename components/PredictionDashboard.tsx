
import React, { useState } from 'react';
import { SocialPrediction, SearchTrend } from '../types';
import { analyzeSpecificContent } from '../services/geminiService';

interface PredictionDashboardProps {
  predictions: SocialPrediction[];
  trends?: SearchTrend[];
  onNewPrediction?: (p: SocialPrediction) => void;
}

const ScoreCircle: React.FC<{ score: number }> = ({ score }) => {
    const circumference = 2 * Math.PI * 24; 
    const offset = circumference - (score / 100) * circumference;
    
    let color = "text-red-500";
    if (score >= 85) color = "text-emerald-500";
    else if (score >= 70) color = "text-blue-500";
    else if (score >= 50) color = "text-amber-500";

    return (
        <div className="relative flex items-center justify-center">
            <svg className="w-16 h-16 transform -rotate-90">
                <circle className="text-gray-800" strokeWidth="4" stroke="currentColor" fill="transparent" r="24" cx="32" cy="32" />
                <circle className={color} strokeWidth="4" strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round" stroke="currentColor" fill="transparent" r="24" cx="32" cy="32" />
            </svg>
            <span className="absolute text-sm font-bold text-white">{score}%</span>
        </div>
    );
};

const ProbabilityBadge: React.FC<{ prob: string }> = ({ prob }) => {
    let classes = "bg-gray-700 text-gray-300 border-gray-600";
    if (prob === 'Blockbuster') classes = "bg-gradient-to-r from-purple-900 to-red-900 text-white border-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.4)] animate-pulse";
    else if (prob === 'High') classes = "bg-emerald-900 text-emerald-100 border-emerald-700";
    else if (prob === 'Medium') classes = "bg-amber-900 text-amber-100 border-amber-700";
    else if (prob === 'Low') classes = "bg-red-900 text-red-100 border-red-700";

    return (
        <span className={`px-2.5 py-1 rounded text-[10px] font-black uppercase tracking-widest border ${classes}`}>
            {prob} HIT
        </span>
    );
};

const SentimentBadge: React.FC<{ sentiment: 'Positive' | 'Neutral' | 'Negative' }> = ({ sentiment }) => {
    let colorClass = "bg-gray-800 text-gray-400 border-gray-700";
    let icon = "○";

    if (sentiment === 'Positive') {
        colorClass = "bg-emerald-900/30 text-emerald-400 border-emerald-500/50";
        icon = "↑";
    } else if (sentiment === 'Negative') {
        colorClass = "bg-red-900/30 text-red-400 border-red-500/50";
        icon = "↓";
    } else if (sentiment === 'Neutral') {
        colorClass = "bg-amber-900/30 text-amber-400 border-amber-500/50";
        icon = "→";
    }

    return (
        <span className={`flex items-center gap-1.5 px-2 py-1 rounded-md border text-[10px] font-black uppercase tracking-widest ${colorClass}`}>
            <span className="text-xs">{icon}</span>
            {sentiment}
        </span>
    );
};

const PredictionCard: React.FC<{ item: SocialPrediction; isSearch?: boolean }> = ({ item, isSearch }) => (
    <div className="bg-[#141414] border border-gray-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col group hover:border-gray-600 transition-all duration-300 relative h-full">
        {/* Poster Image Section */}
        <div className="relative h-56 w-full overflow-hidden">
            {item.imageUrl ? (
                <img 
                    src={item.imageUrl} 
                    alt={item.title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000"
                    onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x225?text=No+Poster+Found';
                    }}
                />
            ) : (
                <div className="w-full h-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center">
                    <svg className="w-12 h-12 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" /></svg>
                </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#141414] via-transparent to-black/50"></div>
            
            {/* Source Badges */}
            <div className="absolute top-2 left-2 flex flex-col gap-1">
                 <div className="flex gap-1">
                    <div className="bg-black/60 backdrop-blur-md px-1.5 py-0.5 rounded border border-white/10 text-[7px] font-black text-white uppercase tracking-widest">YT V3</div>
                    <div className="bg-black/60 backdrop-blur-md px-1.5 py-0.5 rounded border border-white/10 text-[7px] font-black text-white uppercase tracking-widest">IG GRAPH</div>
                 </div>
                 {item.imageUrl?.startsWith('data:image') && (
                     <div className="bg-blue-600/80 backdrop-blur-md px-1.5 py-0.5 rounded border border-blue-400/30 text-[7px] font-black text-white uppercase tracking-widest w-fit">
                        AI Generated Visual
                     </div>
                 )}
            </div>

            {/* IMDb Button */}
            {item.imdbUrl && (
                <a 
                    href={item.imdbUrl} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="absolute top-2 right-2 bg-yellow-500 hover:bg-yellow-400 text-black text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-tighter shadow-xl transition-transform active:scale-95"
                >
                    IMDb
                </a>
            )}
        </div>

        <div className="p-5 flex flex-col flex-1">
            <div className="flex justify-between items-start mb-2 gap-2">
                <div className="max-w-[70%]">
                    <div className="text-[10px] text-gray-400 uppercase font-black tracking-widest mb-1">{item.platform}</div>
                    <h3 className="text-xl font-bold text-white leading-tight group-hover:text-blue-400 transition-colors">{item.title}</h3>
                    
                    {/* Release Date */}
                    {item.releaseDate && (
                        <div className="flex items-center gap-1.5 mt-2 text-[11px] text-orange-400 font-black uppercase tracking-widest">
                            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            Release: {item.releaseDate}
                        </div>
                    )}
                </div>
                <ScoreCircle score={item.popularityScore} />
            </div>

            <div className="flex items-center gap-2 mb-4">
                <ProbabilityBadge prob={item.hitProbability} />
                <SentimentBadge sentiment={item.sentiment} />
            </div>

            {/* Algorithm Breakdown Section - NEW */}
            {item.metrics && (
                <div className="mb-4 bg-gray-800/30 rounded-xl p-3 border border-gray-700/50">
                    <div className="text-[9px] text-gray-500 uppercase font-black tracking-widest mb-2">Algorithm Breakdown</div>
                    <div className="grid grid-cols-2 gap-3 mb-3">
                         <div>
                             <div className="text-[10px] text-gray-400">Trailer Growth</div>
                             <div className="text-xs font-bold text-blue-300">{item.metrics.trailerViewsGrowth || "N/A"}</div>
                         </div>
                         <div>
                             <div className="text-[10px] text-gray-400">Social Buzz</div>
                             <div className="text-xs font-bold text-pink-300">{item.metrics.socialMentionsIncrease || "N/A"}</div>
                         </div>
                    </div>
                    
                    <div className="mb-2">
                         <div className="flex justify-between text-[10px] text-gray-400 mb-1">
                             <span>Comment Sentiment</span>
                             <span>{item.metrics.commentSentimentScore}%</span>
                         </div>
                         <div className="w-full bg-gray-700 h-1.5 rounded-full overflow-hidden">
                             <div 
                                className={`h-full rounded-full ${item.metrics.commentSentimentScore > 70 ? 'bg-emerald-500' : item.metrics.commentSentimentScore > 40 ? 'bg-amber-500' : 'bg-red-500'}`} 
                                style={{ width: `${item.metrics.commentSentimentScore}%` }}
                             ></div>
                         </div>
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-gray-700/50">
                        <span className="text-[10px] text-gray-400">Search Volume</span>
                        <span className={`text-[10px] font-black uppercase px-1.5 py-0.5 rounded ${
                            item.metrics.searchTrendVolume === 'Explosive' ? 'bg-purple-900 text-purple-200' :
                            item.metrics.searchTrendVolume === 'High' ? 'bg-emerald-900 text-emerald-200' :
                            'bg-gray-700 text-gray-300'
                        }`}>
                            {item.metrics.searchTrendVolume}
                        </span>
                    </div>
                </div>
            )}

            {/* Prediction Summary Section */}
            <div className="flex-1">
                <div className="mb-4 p-4 bg-blue-900/5 border border-blue-900/10 rounded-xl">
                    <h4 className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-2">Market Intelligence Analysis</h4>
                    <p className="text-sm text-gray-200 leading-relaxed font-medium">
                        {item.predictionReasoning}
                    </p>
                </div>
            </div>

            {/* Buzz Factors */}
            <div className="flex flex-wrap gap-1.5 mt-auto pt-3 border-t border-gray-800/50">
                {item.buzzFactors.map((buzz, idx) => (
                    <span key={idx} className="text-[8px] font-black uppercase tracking-wider bg-gray-800/50 text-gray-500 px-2 py-1 rounded border border-gray-700/50">
                        {buzz}
                    </span>
                ))}
            </div>
        </div>

        <div className="px-5 py-3 bg-[#1a1a1a] border-t border-gray-800 flex justify-between items-center text-[10px] uppercase font-bold tracking-widest">
            <span className="text-gray-500 italic">Market Pulse</span>
            <span className={item.sentiment === 'Positive' ? 'text-emerald-400' : item.sentiment === 'Negative' ? 'text-red-400' : 'text-amber-400'}>
                {item.sentiment} Sentiment
            </span>
        </div>
    </div>
);

const PredictionDashboard: React.FC<PredictionDashboardProps> = ({ predictions, trends = [] }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [customResults, setCustomResults] = useState<SocialPrediction[]>([]);

    const handleMarketAnalysis = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!searchQuery.trim() || isAnalyzing) return;
        setIsAnalyzing(true);
        try {
            const result = await analyzeSpecificContent(searchQuery);
            setCustomResults(prev => [result, ...prev]);
            setSearchQuery('');
        } catch (error) {
            console.error(error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    return (
        <div className="flex flex-col gap-8">
            <div className="bg-[#141414] border border-orange-600/30 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-2">
                        <span className="bg-orange-600 text-white text-[10px] font-black px-2 py-0.5 rounded uppercase">API Grounded Intelligence</span>
                        <h2 className="text-3xl font-black text-white uppercase tracking-tighter">Market Sentiment Engine</h2>
                    </div>
                    <p className="text-sm text-gray-400 mb-6 max-w-2xl">
                        Dynamic scoring algorithm based on Trailer Momentum (30%), Comment Sentiment (20%), Social Buzz (30%), and Search Volume (20%).
                    </p>
                    <form onSubmit={handleMarketAnalysis} className="flex flex-col md:flex-row gap-4 mt-8">
                        <input 
                            type="text" 
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Analyze content for weighted market scoring..."
                            className="flex-1 bg-[#0b0b0b] border border-gray-700 focus:border-orange-500 text-white px-6 py-4 rounded-2xl outline-none transition-colors"
                        />
                        <button disabled={isAnalyzing} className="bg-orange-600 hover:bg-orange-500 px-10 py-4 rounded-2xl font-black text-white uppercase tracking-widest disabled:opacity-50 transition-all active:scale-95 shadow-lg">
                            {isAnalyzing ? 'Analyzing...' : 'Scan Market'}
                        </button>
                    </form>
                </div>
                {/* Background Decor */}
                <div className="absolute -right-20 -bottom-20 w-64 h-64 bg-orange-600/10 rounded-full blur-3xl"></div>
            </div>

            {customResults.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {customResults.map(item => <PredictionCard key={item.id} item={item} isSearch={true} />)}
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {predictions.map((item) => <PredictionCard key={item.id} item={item} />)}
            </div>
        </div>
    );
};

export default PredictionDashboard;
