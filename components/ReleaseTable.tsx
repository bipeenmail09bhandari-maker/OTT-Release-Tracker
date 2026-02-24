
import React from 'react';
import { OTTRelease } from '../types';

interface ReleaseTableProps {
  data: OTTRelease[];
}

const PlatformBadge = ({ platform }: { platform: string }) => {
  let colorClass = "bg-gray-700 text-gray-200";
  const p = platform.toLowerCase();
  
  if (p.includes('netflix')) colorClass = "bg-red-900 text-red-100 border border-red-700";
  else if (p.includes('prime') || p.includes('amazon')) colorClass = "bg-blue-900 text-blue-100 border border-blue-700";
  else if (p.includes('jio') || p.includes('hotstar')) colorClass = "bg-pink-700 text-pink-50 border border-pink-500";
  else if (p.includes('sony') || p.includes('liv')) colorClass = "bg-indigo-800 text-indigo-50 border border-indigo-600";
  else if (p.includes('zee5')) colorClass = "bg-purple-800 text-purple-100 border border-purple-600";
  else if (p.includes('aha')) colorClass = "bg-orange-600 text-white border border-orange-400";
  else if (p.includes('mx player')) colorClass = "bg-cyan-700 text-cyan-50 border border-cyan-500";
  else colorClass = "bg-gray-800 text-gray-100 border border-gray-600";

  return (
    <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider whitespace-nowrap ${colorClass}`}>
      {platform}
    </span>
  );
};

const ReleaseTable: React.FC<ReleaseTableProps> = ({ data }) => {
  if (data.length === 0) return <div className="p-20 text-center text-gray-500">No releases found.</div>;

  return (
    <div className="overflow-x-auto rounded-2xl border border-gray-800 bg-[#141414] shadow-2xl">
      <table className="min-w-max divide-y divide-gray-800">
        <thead className="bg-[#1f1f1f]">
          <tr>
            <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Platform</th>
            <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Title</th>
            <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">External</th>
            <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">TMDB Score</th>
            <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Release Date</th>
            <th className="px-6 py-4 text-left text-[10px] font-black text-gray-400 uppercase tracking-widest">Language</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-800 text-sm">
          {data.map((release) => (
            <tr key={release.id} className="hover:bg-[#1a1a1a] transition-colors group">
              <td className="px-6 py-4"><PlatformBadge platform={release.platform} /></td>
              <td className="px-6 py-4">
                 <div className="font-bold text-white group-hover:text-blue-400 transition-colors">{release.title}</div>
              </td>
              <td className="px-6 py-4">
                {release.imdbUrl ? (
                    <a href={release.imdbUrl} target="_blank" rel="noopener noreferrer" className="bg-yellow-500 text-black text-[9px] font-black px-2 py-1 rounded hover:bg-yellow-400">IMDb</a>
                ) : <span className="text-gray-700">-</span>}
              </td>
              <td className="px-6 py-4">
                  <span className="text-emerald-400 font-black">★ {release.tmdbRating || 'N/A'}</span>
              </td>
              <td className="px-6 py-4 text-gray-400">{release.releaseDate}</td>
              <td className="px-6 py-4 text-gray-400 uppercase font-bold text-[10px]">{release.language}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ReleaseTable;
