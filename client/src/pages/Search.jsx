import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import FakeMap from '../components/FakeMap';
import ProviderCard from '../components/ProviderCard';
import BookingModal from '../components/BookingModal';
import { 
  Search as SearchIcon, 
  MapPin, 
  Filter, 
  Star, 
  RotateCcw, 
  List, 
  Map as MapIcon, 
  Loader2,
  AlertCircle
} from 'lucide-react';
import { BENGALURU_LOCALITIES, CATEGORIES } from '../data/localities';

const Search = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  // State from query parameters
  const [keyword, setKeyword] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [area, setArea] = useState(searchParams.get('area') || 'All');
  const [minRating, setMinRating] = useState(searchParams.get('rating') || '');
  const [sortBy, setSortBy] = useState('rating');

  // View toggle for mobile (List vs Map)
  const [mobileTab, setMobileTab] = useState('list'); // 'list' | 'map'

  // Data states
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedProvider, setSelectedProvider] = useState(null);
  const [bookingProvider, setBookingProvider] = useState(null);

  // Sync URL query params whenever filters change
  const fetchProviders = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (keyword.trim()) params.append('search', keyword.trim());
      if (category !== 'All') params.append('category', category);
      if (area !== 'All') params.append('area', area);
      if (minRating) params.append('rating', minRating);
      if (sortBy) params.append('sortBy', sortBy);

      setSearchParams(params, { replace: true });

      const res = await api.get(`/providers?${params.toString()}`);
      setProviders(res.data);
      // Auto-select first provider if available
      if (res.data.length > 0 && !selectedProvider) {
        setSelectedProvider(res.data[0]);
      }
    } catch (err) {
      console.error('Failed to fetch providers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviders();
  }, [category, area, minRating, sortBy]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProviders();
  };

  const handleResetFilters = () => {
    setKeyword('');
    setCategory('All');
    setArea('All');
    setMinRating('');
    setSortBy('rating');
    setSearchParams({}, { replace: true });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      
      {/* Search & Filter Header Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-slate-200/80 shadow-xs space-y-4">
        {/* Search row */}
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <SearchIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search provider, business name, service (e.g. Electrical wiring, Salon facial)..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 text-xs sm:text-sm bg-slate-50 rounded-xl border border-slate-200 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
            />
          </div>
          <button
            type="submit"
            className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold rounded-xl transition shadow-xs flex items-center justify-center gap-2"
          >
            Search
          </button>
        </form>

        {/* Dropdown Filters Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Category Select */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700">
              <span className="text-slate-400 font-normal">Category:</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="bg-transparent outline-none cursor-pointer text-blue-700 font-bold"
              >
                <option value="All">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Area / Locality Select */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700">
              <MapPin className="w-3.5 h-3.5 text-blue-600" />
              <span className="text-slate-400 font-normal">Area:</span>
              <select
                value={area}
                onChange={(e) => setArea(e.target.value)}
                className="bg-transparent outline-none cursor-pointer text-blue-700 font-bold"
              >
                <option value="All">All Bengaluru</option>
                {BENGALURU_LOCALITIES.map((loc) => (
                  <option key={loc.name} value={loc.name}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Min Rating */}
            <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              <select
                value={minRating}
                onChange={(e) => setMinRating(e.target.value)}
                className="bg-transparent outline-none cursor-pointer font-bold text-slate-800"
              >
                <option value="">Any Rating</option>
                <option value="4.8">4.8+ Stars</option>
                <option value="4.5">4.5+ Stars</option>
                <option value="4.0">4.0+ Stars</option>
              </select>
            </div>

            {/* Reset Filters */}
            {(category !== 'All' || area !== 'All' || minRating || keyword) && (
              <button
                onClick={handleResetFilters}
                className="flex items-center gap-1 text-xs text-rose-600 hover:text-rose-700 font-semibold px-2 py-1 transition"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
            )}
          </div>

          {/* Sort By */}
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-50 border border-slate-200 px-2.5 py-1.5 rounded-lg text-slate-800 font-semibold outline-none cursor-pointer"
            >
              <option value="rating">Top Rated</option>
              <option value="experience">Experience</option>
              <option value="reviews">Most Reviews</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>
        </div>

        {/* Locality Quick Filter Badges */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 no-scrollbar text-xs">
          <span className="text-slate-400 shrink-0 font-medium mr-1">Bengaluru Hubs:</span>
          {['All', 'Koramangala', 'Indiranagar', 'HSR Layout', 'Whitefield', 'Jayanagar', 'MG Road', 'Malleshwaram', 'Electronic City'].map((locName) => (
            <button
              key={locName}
              onClick={() => setArea(locName)}
              className={`px-2.5 py-1 rounded-lg shrink-0 font-medium transition ${
                area === locName
                  ? 'bg-blue-600 text-white font-bold shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {locName}
            </button>
          ))}
        </div>
      </div>

      {/* Mobile Switcher (List vs Map) */}
      <div className="flex lg:hidden bg-slate-200/80 p-1 rounded-2xl">
        <button
          onClick={() => setMobileTab('list')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
            mobileTab === 'list' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <List className="w-4 h-4" />
          List View ({providers.length})
        </button>
        <button
          onClick={() => setMobileTab('map')}
          className={`flex-1 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition ${
            mobileTab === 'map' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
          }`}
        >
          <MapIcon className="w-4 h-4 text-blue-600" />
          Interactive Map
        </button>
      </div>

      {/* Main Content Split Screen (Cards & Map) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Column: Provider List (7 cols) */}
        <div className={`lg:col-span-7 space-y-4 ${mobileTab === 'map' ? 'hidden lg:block' : 'block'}`}>
          <div className="flex items-center justify-between px-1">
            <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              {loading ? 'Finding providers...' : `Found ${providers.length} service providers`}
            </p>
            {area !== 'All' && (
              <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-md font-semibold border border-blue-200">
                In {area}
              </span>
            )}
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-slate-200 gap-3">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <p className="text-xs text-slate-500 font-medium">Scanning Bengaluru localities...</p>
            </div>
          ) : providers.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-4">
              <div className="w-14 h-14 rounded-full bg-slate-100 flex items-center justify-center mx-auto text-slate-400">
                <AlertCircle className="w-8 h-8" />
              </div>
              <div>
                <h4 className="text-base font-bold text-slate-800">No Providers Found</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  No service providers match your current filter criteria in {area !== 'All' ? area : 'Bengaluru'}. Try resetting filters or choosing "All Bengaluru".
                </p>
              </div>
              <button
                onClick={handleResetFilters}
                className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold hover:bg-blue-700 transition"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {providers.map((provider) => (
                <div
                  key={provider._id}
                  onMouseEnter={() => setSelectedProvider(provider)}
                >
                  <ProviderCard
                    provider={provider}
                    isSelected={selectedProvider?._id === provider._id}
                    onSelect={(p) => setSelectedProvider(p)}
                    onBook={(p) => setBookingProvider(p)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Interactive Bengaluru SVG Map (5 cols, sticky) */}
        <div className={`lg:col-span-5 ${mobileTab === 'list' ? 'hidden lg:block' : 'block'}`}>
          <div className="sticky top-20">
            <FakeMap
              providers={providers}
              selectedProvider={selectedProvider}
              onSelectProvider={(p) => setSelectedProvider(p)}
              onBookProvider={(p) => setBookingProvider(p)}
              height="h-[600px]"
              showLocalityFilter={true}
              activeLocality={area}
              onLocalityChange={(loc) => setArea(loc)}
            />
          </div>
        </div>

      </div>

      {/* Booking Modal */}
      {bookingProvider && (
        <BookingModal
          provider={bookingProvider}
          isOpen={!!bookingProvider}
          onClose={() => setBookingProvider(null)}
          onSuccess={() => setBookingProvider(null)}
        />
      )}
    </div>
  );
};

export default Search;
