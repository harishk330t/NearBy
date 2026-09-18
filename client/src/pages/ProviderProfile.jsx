import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams, useNavigate } from 'react-router-dom';
import api from '../services/api';
import FakeMap from '../components/FakeMap';
import BookingModal from '../components/BookingModal';
import ReviewModal from '../components/ReviewModal';
import { useAuth } from '../context/AuthContext';
import { 
  Star, 
  MapPin, 
  Phone, 
  Award, 
  CheckCircle, 
  Calendar, 
  Clock, 
  Shield, 
  MessageSquare, 
  Loader2,
  ChevronLeft,
  Share2
} from 'lucide-react';
import { CATEGORIES } from '../data/localities';

const ProviderProfile = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [provider, setProvider] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bookingModalOpen, setBookingModalOpen] = useState(searchParams.get('action') === 'book');
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState(null);

  const fetchProviderDetails = async () => {
    try {
      const res = await api.get(`/providers/${id}`);
      setProvider(res.data);
    } catch (err) {
      console.error('Failed to load provider:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProviderDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-xs text-slate-500 font-medium">Loading provider profile...</p>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="max-w-xl mx-auto py-20 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Provider Not Found</h2>
        <p className="text-xs text-slate-500">The requested service provider could not be loaded.</p>
        <button
          onClick={() => navigate('/search')}
          className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-semibold"
        >
          Back to Search
        </button>
      </div>
    );
  }

  const categoryDef = CATEGORIES.find(
    (c) => c.name.toLowerCase() === (provider.category || '').toLowerCase()
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Back button */}
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 transition"
      >
        <ChevronLeft className="w-4 h-4" />
        Back to listings
      </button>

      {/* Profile Header Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs relative overflow-hidden">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <img
              src={
                provider.image ||
                'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=300&q=80'
              }
              alt={provider.businessName}
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-3xl object-cover border-2 border-slate-100 shadow-md"
            />
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`px-3 py-0.5 rounded-full text-xs font-bold ${
                    categoryDef?.light || 'bg-blue-50 text-blue-700'
                  }`}
                >
                  {provider.category}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600 flex items-center gap-1">
                  <Shield className="w-3.5 h-3.5 text-blue-600" /> Verified Expert
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {provider.businessName}
              </h1>

              <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-slate-600">
                <div className="flex items-center gap-1 bg-amber-50 text-amber-800 px-2 py-0.5 rounded-lg font-bold border border-amber-200">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-500" />
                  <span>{provider.rating || '4.8'}</span>
                  <span className="text-slate-500 font-normal">
                    ({provider.reviewsCount || 0} customer reviews)
                  </span>
                </div>

                <span className="text-slate-300">•</span>

                <div className="flex items-center gap-1 font-semibold text-slate-700">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span>{provider.area}, Bengaluru</span>
                </div>

                <span className="text-slate-300">•</span>

                <div className="flex items-center gap-1 text-slate-500">
                  <Award className="w-4 h-4 text-slate-400" />
                  <span>{provider.experienceYears || 3}+ years of experience</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Action Button in Header */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            {provider.phone && (
              <a
                href={`tel:${provider.phone}`}
                className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-2xl transition flex items-center justify-center gap-2"
              >
                <Phone className="w-4 h-4 text-slate-500" />
                {provider.phone}
              </a>
            )}
            <button
              onClick={() => {
                setSelectedService(provider.services?.[0] || null);
                setBookingModalOpen(true);
              }}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-2xl shadow-md shadow-blue-700/20 transition flex items-center justify-center gap-2"
            >
              <Calendar className="w-4 h-4" />
              Book Appointment
            </button>
          </div>

        </div>

        {/* Bio text */}
        {provider.description && (
          <div className="mt-6 pt-6 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              About the Service Provider
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed max-w-3xl">
              {provider.description}
            </p>
          </div>
        )}
      </div>

      {/* Main 2-Column Grid: Services Menu + Mini Map & Info */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left: Services Offered & Reviews (8 cols) */}
        <div className="lg:col-span-8 space-y-8">
          
          {/* Services Offered Section */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900">Services & Rate Card</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Select a service below to schedule an appointment.
                </p>
              </div>
              <span className="text-xs font-semibold px-2.5 py-1 bg-slate-100 rounded-lg text-slate-600">
                {provider.services?.length || 0} options available
              </span>
            </div>

            <div className="space-y-3">
              {provider.services && provider.services.length > 0 ? (
                provider.services.map((service) => (
                  <div
                    key={service._id}
                    className="p-4 rounded-2xl border border-slate-200/80 hover:border-blue-300 hover:bg-blue-50/20 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h4 className="text-base font-bold text-slate-900">{service.name}</h4>
                        <span className="text-[11px] font-medium text-slate-400 flex items-center gap-1 bg-slate-100 px-2 py-0.5 rounded-full">
                          <Clock className="w-3 h-3" />
                          {service.duration || '60 mins'}
                        </span>
                      </div>
                      {service.description && (
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {service.description}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0">
                      <div className="text-right">
                        <span className="text-lg font-black text-slate-900">₹{service.price}</span>
                        <span className="block text-[10px] text-slate-400">Fixed labor rate</span>
                      </div>
                      <button
                        onClick={() => {
                          setSelectedService(service);
                          setBookingModalOpen(true);
                        }}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1"
                      >
                        Select & Book
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-xs text-slate-500">
                  Standard consultation rate: {provider.priceRange}
                </div>
              )}
            </div>
          </div>

          {/* Customer Reviews Section */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/80 shadow-xs space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-black text-slate-900">Verified Customer Reviews</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Feedback from Bengaluru residents who booked this provider
                </p>
              </div>
              <button
                onClick={() => setReviewModalOpen(true)}
                className="px-3.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs rounded-xl border border-blue-200 transition flex items-center gap-1.5"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                Write a Review
              </button>
            </div>

            {provider.reviews && provider.reviews.length > 0 ? (
              <div className="space-y-4">
                {provider.reviews.map((rev) => (
                  <div
                    key={rev._id}
                    className="p-4 rounded-2xl bg-slate-50/70 border border-slate-100 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-800 font-bold text-xs flex items-center justify-center">
                          {rev.userId?.name?.charAt(0) || 'U'}
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800">
                            {rev.userId?.name || 'Verified Resident'}
                          </p>
                          <span className="text-[10px] text-slate-400">
                            {new Date(rev.createdAt).toLocaleDateString('en-IN', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 text-amber-500">
                        {[...Array(5)].map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-3.5 h-3.5 ${
                              idx < rev.rating ? 'fill-amber-400 text-amber-400' : 'text-slate-200'
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed pl-10">
                      "{rev.comment}"
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-xs text-slate-400 italic">
                No reviews yet for this provider. Be the first to share your experience!
              </div>
            )}
          </div>

        </div>

        {/* Right: Location on Mini Bengaluru Map (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-blue-600" />
                Service Coverage Location
              </h3>
              <span className="text-xs font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md">
                {provider.area}
              </span>
            </div>

            <p className="text-xs text-slate-500 leading-relaxed">
              Based in {provider.area}, serving neighboring Bengaluru sectors and layouts.
            </p>

            {/* Mini Bengaluru Map focusing this single provider */}
            <FakeMap
              providers={[provider]}
              selectedProvider={provider}
              height="h-[360px]"
              showLocalityFilter={false}
            />

            <div className="pt-2 text-[11px] text-slate-400 flex items-center justify-between">
              <span>Map Coordinates:</span>
              <span className="font-mono text-slate-600">
                X: {provider.fakeX}%, Y: {provider.fakeY}%
              </span>
            </div>
          </div>

          {/* Guarantee & Safety Box */}
          <div className="bg-slate-900 text-slate-300 rounded-3xl p-5 border border-slate-800 space-y-3">
            <div className="flex items-center gap-2 text-blue-400 font-bold text-xs">
              <Shield className="w-4 h-4" />
              Nearby Bengaluru Guarantee
            </div>
            <ul className="text-xs space-y-2 text-slate-400">
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                Identity & skill verification verified by Nearby
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                Fixed standard prices with zero hidden charges
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle className="w-3.5 h-3.5 text-blue-400 shrink-0 mt-0.5" />
                Direct provider communication & post-service support
              </li>
            </ul>
          </div>
        </div>

      </div>

      {/* Booking Modal */}
      <BookingModal
        provider={provider}
        initialService={selectedService}
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        onSuccess={() => {
          fetchProviderDetails();
        }}
      />

      {/* Review Modal */}
      <ReviewModal
        isOpen={reviewModalOpen}
        onClose={() => setReviewModalOpen(false)}
        provider={provider}
        onSuccess={() => {
          fetchProviderDetails();
        }}
      />

    </div>
  );
};

export default ProviderProfile;
