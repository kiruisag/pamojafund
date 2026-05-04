import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useFundraiserStore } from '@/store/useFundraiserStore';
import { formatKES } from '@/lib/utils';
import { Search, Filter } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export default function ExplorePage() {
  const { fundraisers } = useFundraiserStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const categories = ['All', 'Medical', 'Education', 'Funeral', 'Emergency', 'Business', 'Other'];

  const filteredFundraisers = fundraisers.filter(f => {
    const matchesSearch = f.title.toLowerCase().includes(searchTerm.toLowerCase()) || f.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = activeCategory && activeCategory !== 'All' ? f.category === activeCategory : true;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-4 md:py-8 md:px-0 space-y-6">
      <div className="mb-6">
        <h1 className="text-3xl font-extrabold text-slate-800 mb-2">Explore Causes</h1>
        <p className="text-slate-500 font-medium">Find and support campaigns making a difference.</p>
      </div>

      <div className="flex gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
          <Input 
            type="text"
            placeholder="Search fundraisers..."
            className="pl-12 h-14 rounded-[20px] bg-slate-50 border-slate-200 text-slate-800 font-semibold focus:ring-emerald-600 w-full shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Button size="icon" className="h-14 w-14 rounded-[20px] bg-slate-100 hover:bg-slate-200 border border-slate-200 text-slate-600 shadow-sm shrink-0">
          <Filter className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex overflow-x-auto hide-scrollbar gap-3 pb-2 -mx-4 px-4 md:mx-0 md:px-0">
        {categories.map((category) => (
          <button
            key={category}
            onClick={() => setActiveCategory(category === 'All' ? null : category)}
            className={`whitespace-nowrap px-5 py-2.5 rounded-full text-sm font-bold transition-all shrink-0 ${
              (category === 'All' && !activeCategory) || category === activeCategory
                ? 'bg-slate-800 text-white shadow-md'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="space-y-6 mt-6">
        {filteredFundraisers.length > 0 ? (
          filteredFundraisers.map((fundraiser) => {
            const progress = Math.min((fundraiser.currentAmount / fundraiser.targetAmount) * 100, 100);
            return (
              <Link key={fundraiser.id} to={`/fundraiser/${fundraiser.id}`} className="block bg-slate-100 rounded-[24px] overflow-hidden hover:shadow-lg transition-all border border-slate-100">
                {fundraiser.coverImage && (
                  <div className="h-48 w-full bg-slate-200 relative flex items-center justify-center">
                    <img src={fundraiser.coverImage} alt={fundraiser.title} className="w-full h-full object-cover" />
                    {fundraiser.isLive && (
                      <div className="absolute top-4 right-4 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full animate-pulse shadow-sm flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-white block"></span> LIVE
                      </div>
                    )}
                  </div>
                )}
                <div className="p-5">
                  <div className="text-[11px] font-bold text-emerald-600 mb-2 uppercase tracking-widest">{fundraiser.category}</div>
                  <h3 className="font-extrabold text-slate-800 line-clamp-2 mb-2 text-lg leading-tight">{fundraiser.title}</h3>
                  <p className="text-xs text-slate-500 mb-4 font-medium line-clamp-2">{fundraiser.description}</p>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-slate-500">Raised: {formatKES(fundraiser.currentAmount)}</span>
                      <span className="text-slate-800">{Math.round(progress)}%</span>
                    </div>
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-600 rounded-full" style={{ width: `${progress}%` }} />
                    </div>
                  </div>
                </div>
              </Link>
            );
          })
        ) : (
          <div className="py-12 text-center bg-slate-50 rounded-[24px] border border-slate-200 shadow-sm mt-4">
            <h3 className="text-lg font-bold text-slate-800 mb-2">No fundraisers found</h3>
            <p className="text-slate-500 text-sm">Try adjusting your search or filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}
