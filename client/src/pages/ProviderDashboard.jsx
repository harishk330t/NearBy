import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import FakeMap from '../components/FakeMap';
import { 
  Briefcase, 
  Calendar, 
  Settings, 
  Plus, 
  Trash2, 
  Edit3, 
  CheckCircle, 
  XCircle, 
  Clock, 
  MapPin, 
  Phone, 
  Save, 
  Loader2,
  AlertCircle
} from 'lucide-react';
import { BENGALURU_LOCALITIES, CATEGORIES } from '../data/localities';

const ProviderDashboard = () => {
  const { user, refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' | 'services' | 'profile'

  // Data states
  const [profile, setProfile] = useState(null);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [savingProfile, setSavingProfile] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Form states for profile
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('Electrician');
  const [area, setArea] = useState('Koramangala');
  const [priceRange, setPriceRange] = useState('');
  const [phone, setPhone] = useState('');
  const [experienceYears, setExperienceYears] = useState(3);
  const [description, setDescription] = useState('');
  const [coords, setCoords] = useState({ x: 55, y: 62 });

  // Service modal / add state
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('60 mins');
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [addingService, setAddingService] = useState(false);

  // Load provider data
  const loadProviderData = async () => {
    setLoading(true);
    try {
      const [profRes, bookRes] = await Promise.all([
        api.get('/providers/me/profile'),
        api.get('/bookings/provider'),
      ]);

      const p = profRes.data;
      setProfile(p);
      setServices(p.services || []);
      setBookings(bookRes.data);

      setBusinessName(p.businessName || '');
      setCategory(p.category || 'Electrician');
      setArea(p.area || 'Koramangala');
      setPriceRange(p.priceRange || '₹299 - ₹999');
      setPhone(p.phone || '');
      setExperienceYears(p.experienceYears || 3);
      setDescription(p.description || '');
      setCoords({ x: p.fakeX || 55, y: p.fakeY || 62 });
    } catch (err) {
      console.error('Failed to load provider profile:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProviderData();
  }, []);

  // When locality is changed from dropdown, snap pin to preset coordinates
  const handleAreaChange = (newArea) => {
    setArea(newArea);
    const foundLoc = BENGALURU_LOCALITIES.find((l) => l.name === newArea);
    if (foundLoc) {
      setCoords({ x: foundLoc.fakeX, y: foundLoc.fakeY });
    }
  };

  // Save profile and pin location
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setMessage('');
    setError('');

    try {
      await api.post('/providers', {
        businessName,
        category,
        area,
        priceRange,
        phone,
        experienceYears,
        description,
        fakeX: coords.x,
        fakeY: coords.y,
      });

      setMessage('Profile and Bengaluru map pin updated successfully!');
      refreshUser();
      loadProviderData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  // Update booking status (confirm, cancel, complete)
  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await api.put(`/bookings/${bookingId}/status`, { status });
      // Refresh bookings
      const bookRes = await api.get('/bookings/provider');
      setBookings(bookRes.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update booking status');
    }
  };

  // Add a new service
  const handleAddService = async (e) => {
    e.preventDefault();
    if (!newServiceName || !newServicePrice) return;
    setAddingService(true);
    try {
      await api.post('/services', {
        name: newServiceName,
        price: Number(newServicePrice),
        duration: newServiceDuration,
        description: newServiceDesc,
        category,
      });

      setNewServiceName('');
      setNewServicePrice('');
      setNewServiceDesc('');
      loadProviderData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add service');
    } finally {
      setAddingService(false);
    }
  };

  // Delete a service
  const handleDeleteService = async (serviceId) => {
    if (!window.confirm('Delete this service offering?')) return;
    try {
      await api.delete(`/services/${serviceId}`);
      loadProviderData();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete service');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        <p className="text-xs text-slate-500 font-medium">Loading provider dashboard...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Dashboard Top Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
              Provider Center
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs font-semibold text-slate-600 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-blue-600" />
              {area}, Bengaluru
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            {profile?.businessName || `${user.name}'s Services`}
          </h1>
        </div>

        {/* Quick KPI stats */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 bg-slate-50 rounded-2xl border border-slate-200 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Bookings</span>
            <p className="text-lg font-black text-slate-900">{bookings.length}</p>
          </div>
          <div className="px-4 py-2 bg-slate-50 rounded-2xl border border-slate-200 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Rating</span>
            <p className="text-lg font-black text-amber-500">{profile?.rating || '4.8'} ★</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'bookings'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Incoming Bookings ({bookings.filter((b) => b.status === 'pending').length} new)
        </button>

        <button
          onClick={() => setActiveTab('services')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'services'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          Manage Services ({services.length})
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
            activeTab === 'profile'
              ? 'bg-slate-900 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Settings className="w-4 h-4" />
          Profile & Bengaluru Pin
        </button>
      </div>

      {/* TAB 1: BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800">Customer Appointments</h3>
            <span className="text-xs text-slate-500">
              Accept requests to confirm service visits
            </span>
          </div>

          {bookings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
              <Calendar className="w-10 h-10 text-slate-300 mx-auto" />
              <h4 className="text-sm font-bold text-slate-700">No incoming bookings yet</h4>
              <p className="text-xs text-slate-500">
                When customers book your services from the Bengaluru map, they will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <div
                  key={b._id}
                  className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                      <h4 className="text-base font-bold text-slate-900">
                        {b.userId?.name || 'Customer'}
                      </h4>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                        <span className="flex items-center gap-1 font-semibold text-slate-700">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {b.customerPhone || b.userId?.phone || 'No phone'}
                        </span>
                        <span>•</span>
                        <span>{b.userId?.email}</span>
                      </div>
                    </div>

                    <div>
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                          b.status === 'confirmed'
                            ? 'bg-sky-50 text-sky-700 border border-sky-200'
                            : b.status === 'completed'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : b.status === 'cancelled'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        Status: {b.status.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Service Requested
                      </span>
                      <p className="font-bold text-slate-800">{b.serviceId?.name}</p>
                      <p className="text-blue-600 font-extrabold text-sm">₹{b.totalPrice}</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Date & Time Slot
                      </span>
                      <p className="font-bold text-slate-800">{b.date}</p>
                      <p className="text-slate-500">{b.timeSlot}</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Customer Address
                      </span>
                      <p className="font-medium text-slate-700 line-clamp-2">
                        {b.customerAddress}
                      </p>
                    </div>
                  </div>

                  {b.customerNotes && (
                    <p className="text-xs text-slate-500 bg-amber-50/50 p-2.5 rounded-xl border border-amber-200/40">
                      <span className="font-semibold text-amber-800">Special Notes:</span> {b.customerNotes}
                    </p>
                  )}

                  {/* Action Buttons */}
                  <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
                    {b.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleUpdateBookingStatus(b._id, 'confirmed')}
                          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Accept Booking
                        </button>
                        <button
                          onClick={() => handleUpdateBookingStatus(b._id, 'cancelled')}
                          className="px-3.5 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 font-bold text-xs rounded-xl transition flex items-center gap-1.5"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject
                        </button>
                      </>
                    )}

                    {b.status === 'confirmed' && (
                      <button
                        onClick={() => handleUpdateBookingStatus(b._id, 'completed')}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
                      >
                        <CheckCircle className="w-3.5 h-3.5" /> Mark as Completed
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: SERVICES */}
      {activeTab === 'services' && (
        <div className="space-y-6">
          {/* Add Service Card */}
          <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Plus className="w-4 h-4 text-blue-600" />
              Add New Service Offering
            </h3>

            <form onSubmit={handleAddService} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Service Name</label>
                <input
                  type="text"
                  placeholder="e.g. Switchboard Installation"
                  required
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Price (₹ INR)</label>
                <input
                  type="number"
                  placeholder="e.g. 399"
                  required
                  min="0"
                  value={newServicePrice}
                  onChange={(e) => setNewServicePrice(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Approx. Duration</label>
                <input
                  type="text"
                  placeholder="e.g. 45 mins"
                  value={newServiceDuration}
                  onChange={(e) => setNewServiceDuration(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">Short Description</label>
                <input
                  type="text"
                  placeholder="What is included in this service?"
                  value={newServiceDesc}
                  onChange={(e) => setNewServiceDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={addingService}
                  className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
                >
                  {addingService ? 'Adding...' : '+ Add Service'}
                </button>
              </div>
            </form>
          </div>

          {/* Existing Services List */}
          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-800">Your Active Rate Card</h3>
            {services.length === 0 ? (
              <p className="text-xs text-slate-400 italic">No services added yet.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {services.map((svc) => (
                  <div
                    key={svc._id}
                    className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-start justify-between gap-4"
                  >
                    <div>
                      <h4 className="text-sm font-bold text-slate-900">{svc.name}</h4>
                      <p className="text-xs text-slate-500 mt-0.5">{svc.description}</p>
                      <div className="flex items-center gap-3 mt-2 text-xs">
                        <span className="font-extrabold text-blue-600 text-sm">₹{svc.price}</span>
                        <span className="text-slate-400 font-medium">• {svc.duration}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteService(svc._id)}
                      className="text-slate-400 hover:text-rose-600 p-2 rounded-xl transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: PROFILE & BENGALURU MAP PIN */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          {message && (
            <div className="p-4 bg-blue-50 border border-blue-200 text-blue-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
              <CheckCircle className="w-4 h-4 shrink-0" />
              {message}
            </div>
          )}
          {error && (
            <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left: Info Inputs (6 cols) */}
            <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
              <h3 className="text-base font-bold text-slate-900">Provider Information</h3>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Business / Profile Name
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Service Category
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Bengaluru Locality
                  </label>
                  <select
                    value={area}
                    onChange={(e) => handleAreaChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                  >
                    {BENGALURU_LOCALITIES.map((loc) => (
                      <option key={loc.name} value={loc.name}>
                        {loc.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Price Range Indicator
                  </label>
                  <input
                    type="text"
                    value={priceRange}
                    onChange={(e) => setPriceRange(e.target.value)}
                    placeholder="e.g. ₹299 - ₹999"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Contact Phone Number
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98450 12345"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Bio / Description
                </label>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your expertise and service coverage..."
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2"
              >
                {savingProfile ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Profile & Pin Coordinates
              </button>
            </div>

            {/* Right: Bengaluru Fake Map Interactive Pin Positioner (6 cols) */}
            <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    Place Your Pin on the Bengaluru Grid
                  </h3>
                  <p className="text-xs text-slate-500">
                    Click anywhere on the map to place your pin, or choose a locality above.
                  </p>
                </div>
                <div className="px-2 py-1 bg-blue-50 rounded-lg text-blue-800 text-xs font-mono font-bold">
                  {coords.x}%, {coords.y}%
                </div>
              </div>

              {/* Fake Map in Picker Mode */}
              <FakeMap
                isPicker={true}
                pickerCoords={coords}
                onCoordsChange={(newCoords) => setCoords(newCoords)}
                height="h-[460px]"
                showLocalityFilter={false}
              />

              <p className="text-[11px] text-slate-400">
                Tip: Customers browsing the Bengaluru map will see your pin at this exact position.
              </p>
            </div>

          </div>
        </form>
      )}

    </div>
  );
};

export default ProviderDashboard;
