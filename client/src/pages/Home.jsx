import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import FakeMap from '../components/FakeMap';
import ProviderCard from '../components/ProviderCard';
import BookingModal from '../components/BookingModal';
import { 
  Search, 
  MapPin, 
  Star, 
  Shield, 
  Clock, 
  Zap, 
  Wrench, 
  Sparkles, 
  Scissors, 
  GraduationCap, 
  Tv, 
  Hammer, 
  Paintbrush,
  ArrowRight,
  CheckCircle2,
  PhoneCall
} from 'lucide-react';
import { BENGALURU_LOCALITIES, CATEGORIES } from '../data/localities';

const categoryIcons = {
  Zap,
  Wrench,
  Sparkles,
  Scissors,
  GraduationCap,
  Tv,
  Hammer,
  Paintbrush,
};

const Home = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedArea, setSelectedArea] = useState('All');
  const [featuredProviders, setFeaturedProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingProvider, setBookingProvider] = useState(null);

  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const res = await api.get('/providers?sortBy=rating');
        setFeaturedProviders(res.data.slice(0, 6));
      } catch (err) {
        console.error('Failed to load featured providers:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm) params.append('search', searchTerm);
    if (selectedArea && selectedArea !== 'All') params.append('area', selectedArea);
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="space-y-16 pb-20">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-900 via-slate-900 to-slate-900 text-white pt-16 pb-24 px-4 sm:px-6 lg:px-8">
        {/* Subtle background city glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-500/20 via-transparent to-transparent pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-500/10 border border-blue-400/30 text-blue-300 text-xs font-semibold backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
            Hyper-Local Home Services Across Bengaluru
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight">
            Book Trusted Local Services <br />
            <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-sky-400 bg-clip-text text-transparent">
              Right In Your Bengaluru Locality
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            Discover verified electricians, plumbers, home salons, cleaners, and tutors in Koramangala, Indiranagar, HSR, Whitefield, and beyond.
          </p>

          {/* Search Bar with Locality Dropdown */}
          <form
            onSubmit={handleSearchSubmit}
            className="mt-8 max-w-3xl mx-auto bg-white p-2.5 sm:p-3 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200/80 flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-slate-800"
          >
            {/* Locality Selector */}
            <div className="flex items-center gap-2 px-3 py-2 sm:py-0 w-full sm:w-56 border-b sm:border-b-0 sm:border-r border-slate-200">
              <MapPin className="w-4 h-4 text-blue-600 shrink-0" />
              <select
                value={selectedArea}
                onChange={(e) => setSelectedArea(e.target.value)}
                className="w-full bg-transparent text-xs sm:text-sm font-semibold text-slate-700 outline-none cursor-pointer"
              >
                <option value="All">All Bengaluru Areas</option>
                {BENGALURU_LOCALITIES.map((loc) => (
                  <option key={loc.name} value={loc.name}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Keyword Input */}
            <div className="flex items-center gap-2 px-3 py-1 flex-1 w-full">
              <Search className="w-4 h-4 text-slate-400 shrink-0" />
              <input
                type="text"
                placeholder="What service do you need? (e.g. AC Repair, Fan, Salon)"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full text-xs sm:text-sm text-slate-800 placeholder-slate-400 outline-none bg-transparent"
              />
            </div>

            {/* Search Submit Button */}
            <button
              type="submit"
              className="w-full sm:w-auto px-7 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm rounded-xl sm:rounded-2xl transition shadow-md shadow-blue-700/20 shrink-0 flex items-center justify-center gap-1.5"
            >
              Search
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Locality chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 pt-3 text-xs text-slate-400">
            <span className="font-semibold text-slate-300">Popular Localities:</span>
            {['Koramangala', 'Indiranagar', 'HSR Layout', 'Whitefield', 'Jayanagar'].map((area) => (
              <button
                key={area}
                onClick={() => navigate(`/search?area=${encodeURIComponent(area)}`)}
                className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
              >
                {area}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Category Grid Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Browse Categories
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Top Services on Demand
            </h2>
          </div>
          <Link
            to="/search"
            className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1 group"
          >
            Explore all services
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {CATEGORIES.map((cat) => {
            const IconComponent = categoryIcons[cat.icon] || Zap;
            return (
              <Link
                key={cat.name}
                to={`/search?category=${encodeURIComponent(cat.name)}`}
                className="group flex flex-col items-center text-center p-4 bg-white rounded-2xl border border-slate-200/80 hover:border-blue-400 hover:shadow-lg transition-all duration-200"
              >
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-md ${cat.color} group-hover:scale-110 transition-transform mb-3`}
                >
                  <IconComponent className="w-6 h-6" />
                </div>
                <span className="text-xs font-bold text-slate-800 group-hover:text-blue-600 transition leading-tight">
                  {cat.name}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Interactive Map Spotlight Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-400 uppercase tracking-wider">
                <MapPin className="w-4 h-4" />
                Custom Bengaluru Spatial Map
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white mt-1">
                Explore Service Providers On The Bengaluru Grid
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 max-w-xl">
                Click pins across Koramangala, Indiranagar, HSR, and Whitefield to view live provider details, upfront prices, and book directly.
              </p>
            </div>
            <Link
              to="/search"
              className="px-5 py-2.5 rounded-xl bg-blue-500 hover:bg-blue-600 text-white font-bold text-xs sm:text-sm transition flex items-center gap-2 self-start md:self-auto shadow-md"
            >
              Open Full Map & Filters
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Interactive Map Preview */}
          <FakeMap
            providers={featuredProviders}
            height="h-[460px]"
            showLocalityFilter={true}
            onBookProvider={(provider) => setBookingProvider(provider)}
          />
        </div>
      </section>

      {/* Featured Service Providers Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-blue-600">
              Verified Experts
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
              Top-Rated Bengaluru Service Pros
            </h2>
          </div>
          <Link
            to="/search"
            className="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 flex items-center gap-1"
          >
            See All Providers
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-48 bg-slate-200 animate-pulse rounded-2xl border border-slate-200"
              />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProviders.map((prov) => (
              <ProviderCard
                key={prov._id}
                provider={prov}
                onBook={(p) => setBookingProvider(p)}
              />
            ))}
          </div>
        )}
      </section>

      {/* How Nearby Works in Bengaluru */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-blue-50/70 border border-blue-200/80 rounded-3xl p-8 sm:p-12 text-center">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
            Effortless Booking
          </span>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            How Nearby Works for You
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto mt-2">
            Get your home repaired, sanitized, or beautified in three easy steps with zero hassle.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-10">
            <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-black text-lg flex items-center justify-center mx-auto shadow-md">
                1
              </div>
              <h3 className="text-base font-bold text-slate-800">Choose Your Locality</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Filter service providers operating right in your Bengaluru neighborhood using our interactive city map.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-black text-lg flex items-center justify-center mx-auto shadow-md">
                2
              </div>
              <h3 className="text-base font-bold text-slate-800">Pick Service & Slot</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Review transparent pricing menus, read real verified ratings, and choose your preferred morning or evening time slot.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-blue-100 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white font-black text-lg flex items-center justify-center mx-auto shadow-md">
                3
              </div>
              <h3 className="text-base font-bold text-slate-800">Service Delivered</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                The verified expert arrives on time at your door. Pay securely with cash or UPI upon work completion and leave a review.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Provider CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-3xl p-8 sm:p-12 text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-xl border border-slate-700">
          <div className="space-y-3 max-w-xl">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-400 border border-blue-500/30">
              For Bengaluru Professionals
            </span>
            <h2 className="text-2xl sm:text-3xl font-black">
              Are you a Service Professional in Bengaluru?
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Grow your client base across Koramangala, Indiranagar, Whitefield, and HSR Layout. Set your service offerings, define your map pin, and accept bookings with zero upfront commissions.
            </p>
          </div>
          <Link
            to="/signup?role=provider"
            className="px-7 py-3.5 bg-blue-500 hover:bg-blue-600 text-white font-bold text-sm rounded-2xl shadow-lg transition shrink-0 flex items-center gap-2"
          >
            Register as a Provider
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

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

export default Home;
