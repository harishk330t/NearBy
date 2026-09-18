import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useProviderAuth } from '../context/ProviderAuthContext';
import FakeMap from '../components/FakeMap';
import { 
  Briefcase, 
  Calendar, 
  Settings, 
  Plus, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  Clock, 
  MapPin, 
  Phone, 
  Save, 
  Loader2, 
  AlertCircle,
  RefreshCw,
  Award,
  Upload
} from 'lucide-react';
import { BENGALURU_LOCALITIES, CATEGORIES } from '../data/localities';

const ProviderDashboard = () => {
  const { user, refreshUser } = useProviderAuth();
  const [activeTab, setActiveTab] = useState('bookings'); // 'bookings' | 'services' | 'profile'

  const [profile, setProfile] = useState(null);
  const [services, setServices] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Profile fields
  const [businessName, setBusinessName] = useState('');
  const [category, setCategory] = useState('Cleaning');
  const [area, setArea] = useState('Koramangala');
  const [priceRange, setPriceRange] = useState('');
  const [phone, setPhone] = useState('');
  const [experienceYears, setExperienceYears] = useState(3);
  const [description, setDescription] = useState('');
  const [coords, setCoords] = useState({ x: 55, y: 62 });

  // Add service fields
  const [newServiceName, setNewServiceName] = useState('');
  const [newServicePrice, setNewServicePrice] = useState('');
  const [newServiceDuration, setNewServiceDuration] = useState('60 mins');
  const [newServiceDesc, setNewServiceDesc] = useState('');
  const [newServiceCategory, setNewServiceCategory] = useState('');
  const [addingService, setAddingService] = useState(false);
  const [bulkUploading, setBulkUploading] = useState(false);

  const loadData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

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
      setCategory(p.category || 'Cleaning');
      setNewServiceCategory(p.category || 'Cleaning');
      setArea(p.area || 'Koramangala');
      setPriceRange(p.priceRange || '₹499 - ₹1,899');
      setPhone(p.phone || '');
      setExperienceYears(p.experienceYears || 3);
      setDescription(p.description || '');
      setCoords({ x: p.fakeX || 55, y: p.fakeY || 62 });
    } catch (err) {
      console.error('Failed to load provider data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAreaChange = (newArea) => {
    setArea(newArea);
    const foundLoc = BENGALURU_LOCALITIES.find((l) => l.name === newArea);
    if (foundLoc) {
      setCoords({ x: foundLoc.fakeX, y: foundLoc.fakeY });
    }
  };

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

      setMessage('Business profile and Bengaluru map pin saved successfully!');
      refreshUser();
      loadData(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUpdateBookingStatus = async (bookingId, status) => {
    try {
      await api.put(`/bookings/${bookingId}/status`, { status });
      loadData(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update booking status');
    }
  };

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
        category: newServiceCategory,
      });
      setNewServiceName('');
      setNewServicePrice('');
      setNewServiceDesc('');
      loadData(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to add service');
    } finally {
      setAddingService(false);
    }
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setBulkUploading(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const text = event.target.result;
        const rows = text.split('\n').map(row => row.trim()).filter(row => row);
        
        // Assuming CSV header: Name,Price,Duration,Description,Category
        // Skip header row if it contains 'name' or 'price'
        const dataRows = rows[0].toLowerCase().includes('name') ? rows.slice(1) : rows;
        
        const servicesData = dataRows.map(row => {
          // simple CSV split by comma
          const cols = row.split(',').map(c => c.trim());
          return {
            name: cols[0],
            price: Number(cols[1]),
            duration: cols[2] || '60 mins',
            description: cols[3] || '',
            category: cols[4] || category, // fallback to provider category
          };
        }).filter(svc => svc.name && !isNaN(svc.price));

        if (servicesData.length === 0) {
          alert('No valid services found in CSV.');
          setBulkUploading(false);
          return;
        }

        await api.post('/services/bulk', servicesData);
        alert(`Successfully imported ${servicesData.length} services!`);
        loadData(true);
      } catch (err) {
        console.error('CSV upload error:', err);
        alert(err.response?.data?.message || 'Failed to bulk upload services. Check format: Name,Price,Duration,Description,Category');
      } finally {
        setBulkUploading(false);
        e.target.value = null; // reset input
      }
    };
    reader.readAsText(file);
  };

  const handleDeleteService = async (serviceId) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;
    try {
      await api.delete(`/services/${serviceId}`);
      loadData(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to delete service');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-600" />
        <p className="text-xs text-slate-500 font-medium">Loading workplace dashboard...</p>
      </div>
    );
  }

  const pendingBookingsCount = bookings.filter((b) => b.status === 'pending').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Provider Hero Header */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              Active Provider
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs font-semibold text-slate-600 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" />
              {area}, Bengaluru
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-1">
            {profile?.businessName || user.name}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Operating from {area} • Category: <span className="font-semibold text-emerald-700">{category}</span>
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="p-2 text-slate-500 hover:text-emerald-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition"
            title="Refresh bookings and profile"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>
          <div className="px-4 py-2 bg-slate-50 rounded-2xl border border-slate-200 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Rating</span>
            <p className="text-lg font-black text-amber-500">{profile?.rating || '4.8'} ★</p>
          </div>
          <div className="px-4 py-2 bg-slate-50 rounded-2xl border border-slate-200 text-center">
            <span className="text-[10px] uppercase font-bold text-slate-400">Total Bookings</span>
            <p className="text-lg font-black text-slate-900">{bookings.length}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-3 overflow-x-auto no-scrollbar">
        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'bookings'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Calendar className="w-4 h-4" />
          Incoming Bookings {pendingBookingsCount > 0 && `(${pendingBookingsCount} pending)`}
        </button>

        <button
          onClick={() => setActiveTab('services')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'services'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Briefcase className="w-4 h-4" />
          Rate Card & Services ({services.length})
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'profile'
              ? 'bg-emerald-600 text-white shadow-xs'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Settings className="w-4 h-4" />
          Profile & Bengaluru Map Pin
        </button>
      </div>

      {/* TAB 1: BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-800">Customer Appointments</h3>
            <span className="text-xs text-slate-500">Respond to incoming bookings promptly</span>
          </div>

          {bookings.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
              <Calendar className="w-12 h-12 text-slate-300 mx-auto" />
              <h4 className="text-base font-bold text-slate-800">No Booking Requests Yet</h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Customer bookings made on the Bengaluru platform will instantly appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((b) => (
                <div
                  key={b._id}
                  className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4 hover:border-slate-300 transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                    <div>
                      <h4 className="text-base font-bold text-slate-900">{b.userId?.name}</h4>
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
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : b.status === 'cancelled'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200 animate-pulse'
                        }`}
                      >
                        {b.status.toUpperCase()}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Service
                      </span>
                      <p className="font-bold text-slate-800">{b.serviceId?.name}</p>
                      <p className="text-emerald-600 font-extrabold text-sm">₹{b.totalPrice}</p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Date & Time
                      </span>
                      <p className="font-bold text-slate-800 flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                        {b.date}
                      </p>
                      <p className="text-slate-500 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        {b.timeSlot}
                      </p>
                    </div>

                    <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Bengaluru Location
                      </span>
                      <p className="font-medium text-slate-700 line-clamp-2">
                        {b.customerAddress}
                      </p>
                    </div>
                  </div>

                  {b.customerNotes && (
                    <p className="text-xs text-slate-600 bg-amber-50/50 p-2.5 rounded-xl border border-amber-200/40">
                      <span className="font-semibold text-amber-800">Special Note:</span> {b.customerNotes}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="pt-2 flex items-center justify-end gap-2">
                    {b.status === 'pending' && (
                      <>
                        <button
                          onClick={() => handleUpdateBookingStatus(b._id, 'confirmed')}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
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
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center gap-1.5"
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

      {/* TAB 2: SERVICES & RATE CARD */}
      {activeTab === 'services' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Plus className="w-4 h-4 text-emerald-600" />
                Add Service Offering
              </h3>
              
              <div>
                <input
                  type="file"
                  accept=".csv"
                  id="csv-upload"
                  className="hidden"
                  onChange={handleFileUpload}
                  disabled={bulkUploading}
                />
                <label
                  htmlFor="csv-upload"
                  className={`cursor-pointer px-4 py-2 border border-emerald-200 text-emerald-700 bg-emerald-50 hover:bg-emerald-100 font-bold text-xs rounded-xl transition flex items-center gap-1.5 ${bulkUploading ? 'opacity-50 cursor-not-allowed' : ''}`}
                >
                  {bulkUploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  {bulkUploading ? 'Uploading...' : 'Bulk Upload CSV'}
                </label>
              </div>
            </div>

            <form onSubmit={handleAddService} className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Service Title</label>
                <input
                  type="text"
                  placeholder="e.g. Master Bathroom Tile Scrubbing"
                  required
                  value={newServiceName}
                  onChange={(e) => setNewServiceName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Labor Fee (₹ INR)</label>
                <input
                  type="number"
                  placeholder="e.g. 549"
                  required
                  min="0"
                  value={newServicePrice}
                  onChange={(e) => setNewServicePrice(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Est. Duration</label>
                <input
                  type="text"
                  placeholder="e.g. 1.5 hrs"
                  value={newServiceDuration}
                  onChange={(e) => setNewServiceDuration(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Service Category</label>
                <select
                  value={newServiceCategory}
                  onChange={(e) => setNewServiceCategory(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500 bg-white"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1">Service Details</label>
                <input
                  type="text"
                  placeholder="What does this service include?"
                  value={newServiceDesc}
                  onChange={(e) => setNewServiceDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={addingService}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition"
                >
                  {addingService ? 'Saving...' : '+ Add to Rate Card'}
                </button>
              </div>
            </form>
          </div>

          <div className="space-y-3">
            <h3 className="text-base font-bold text-slate-800">Your Active Service Menu</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {services.map((svc) => (
                <div
                  key={svc._id}
                  className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs flex items-start justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-slate-100 text-slate-600 border border-slate-200">
                        {svc.category}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-slate-900">{svc.name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">{svc.description}</p>
                    <div className="flex items-center gap-3 mt-2 text-xs">
                      <span className="font-extrabold text-emerald-600 text-sm">₹{svc.price}</span>
                      <span className="text-slate-400 font-medium">• {svc.duration}</span>
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteService(svc._id)}
                    className="text-slate-400 hover:text-rose-600 p-2 rounded-xl transition"
                    title="Remove service"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PROFILE & BENGALURU MAP PIN */}
      {activeTab === 'profile' && (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          {message && (
            <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-semibold flex items-center gap-2">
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
            <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <h3 className="text-base font-bold text-slate-900">Provider Information</h3>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Business / Brand Name
                </label>
                <input
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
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
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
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
                    Bengaluru Area
                  </label>
                  <select
                    value={area}
                    onChange={(e) => handleAreaChange(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none bg-white"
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
                    placeholder="e.g. ₹499 - ₹1,899"
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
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
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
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
                  placeholder="+91 98860 11223"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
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
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm rounded-xl shadow-md transition flex items-center justify-center gap-2"
              >
                {savingProfile ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                Save Workplace Profile & Map Pin
              </button>
            </div>

            <div className="lg:col-span-6 bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-emerald-600" />
                    Place Your Pin on Bengaluru Map
                  </h3>
                  <p className="text-xs text-slate-500">
                    Click anywhere on the map to set your location pin.
                  </p>
                </div>
                <div className="px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-lg text-xs font-mono font-bold">
                  {coords.x}%, {coords.y}%
                </div>
              </div>

              <FakeMap
                pickerCoords={coords}
                onCoordsChange={(newCoords) => setCoords(newCoords)}
                height="h-[460px]"
              />

              <p className="text-[11px] text-slate-400">
                Customers discover your business based on this pin position on the map.
              </p>
            </div>
          </div>
        </form>
      )}

    </div>
  );
};

export default ProviderDashboard;
