
import React from 'react';
import { FilterState } from '../types';

interface FiltersProps {
  filters: FilterState;
  setFilters: React.Dispatch<React.SetStateAction<FilterState>>;
  platforms: string[];
}

const Filters: React.FC<FiltersProps> = ({ filters, setFilters, platforms }) => {
  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  // Pre-defined key platforms to ensure they are always visible if data exists
  const keyPlatforms = ["JioHotstar", "Sony LIV", "ZEE5", "Aha", "Amazon MX Player"];
  const combinedPlatforms = Array.from(new Set([...keyPlatforms, ...platforms])).sort();

  return (
    <div className="flex flex-wrap gap-4 mb-8 p-6 bg-[#141414] rounded-2xl border border-gray-800 shadow-xl">
      <div className="flex-1 min-w-[200px]">
        <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Streaming Platform</label>
        <div className="relative">
          <select
            name="platform"
            value={filters.platform}
            onChange={handleChange}
            className="w-full bg-[#1a1a1a] text-white border border-gray-700 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none transition-all cursor-pointer font-bold"
          >
            <option value="">All Services</option>
            {combinedPlatforms.map(p => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>
      </div>

      <div className="flex-1 min-w-[150px]">
        <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Category</label>
        <div className="relative">
          <select
            name="category"
            value={filters.category}
            onChange={handleChange}
            className="w-full bg-[#1a1a1a] text-white border border-gray-700 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none transition-all cursor-pointer font-bold"
          >
            <option value="">All Types</option>
            <option value="Film">Film</option>
            <option value="TV Show">TV Show</option>
            <option value="Documentary">Documentary</option>
            <option value="Stand-up Comedy">Comedy</option>
            <option value="Short Film">Shorts</option>
            <option value="Reality">Reality</option>
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>
      </div>

       <div className="flex-1 min-w-[150px]">
        <label className="block text-[10px] font-black text-gray-500 uppercase tracking-widest mb-2">Language</label>
        <div className="relative">
          <select
            name="language"
            value={filters.language}
            onChange={handleChange}
            className="w-full bg-[#1a1a1a] text-white border border-gray-700 rounded-xl py-3 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm appearance-none transition-all cursor-pointer font-bold"
          >
            <option value="">All Languages</option>
            <option value="English">English</option>
            <option value="Hindi">Hindi</option>
            <option value="Telugu">Telugu</option>
            <option value="Tamil">Tamil</option>
            <option value="Malayalam">Malayalam</option>
            <option value="Kannada">Kannada</option>
            <option value="Korean">Korean</option>
            <option value="Spanish">Spanish</option>
          </select>
          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-gray-500">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Filters;
