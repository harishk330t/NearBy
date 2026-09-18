import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { 
  ShieldCheck, 
  Users, 
  Briefcase, 
  Calendar, 
  IndianRupee, 
  RefreshCw, 
  Loader2, 
  CheckCircle, 
  XCircle,
  MapPin,
  Clock,
  Search,
  Phone,
  Mail,
  X,
  ExternalLink,
  Eye,
  FileText
} from 'lucide-react';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [providers, setProviders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('customers'); // 'customers' | 'providers' | 'bookings'
  const [searchTerm, setSearchTerm] = useState('');

  // Selected customer for detailed view modal
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerModalLoading, setCustomerModalLoading] = useState(false);

  const loadAdminData = async (silent = false) => {
    if (!silent) setLoading(true);
    else setRefreshing(true);

    try {
      const [statsRes, provRes, bookRes, usersRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/providers'),
        api.get('/admin/bookings'),
        api.get('/admin/users'),
      ]);

      setStats(statsRes.data);
      setProviders(provRes.data);
      setBookings(bookRes.data);
      setUsers(usersRes.data);
    } catch (err) {
      console.error('Failed to load admin telemetry:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleToggleApproval = async (providerId) => {
    try {
      await api.put(`/admin/providers/${providerId}/toggle-approval`);
      loadAdminData(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to toggle provider approval');
    }
  };

  const handleViewCustomerDetails = async (userId) => {
    setCustomerModalLoading(true);
    setSelectedCustomer(null);
    try {
      const res = await api.get(`/admin/users/${userId}`);
      setSelectedCustomer(res.data);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to fetch customer profile');
    } finally {
      setCustomerModalLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-purple-600" />
        <p className="text-xs text-slate-500 font-medium">Loading platform telemetry...</p>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      u.name?.toLowerCase().includes(term) ||
      u.email?.toLowerCase().includes(term) ||
      u.phone?.toLowerCase().includes(term)
    );
  });

  const filteredProviders = providers.filter((p) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      p.businessName?.toLowerCase().includes(term) ||
      p.category?.toLowerCase().includes(term) ||
      p.area?.toLowerCase().includes(term) ||
      p.userId?.email?.toLowerCase().includes(term)
    );
  });

  const filteredBookings = bookings.filter((b) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      b.userId?.name?.toLowerCase().includes(term) ||
      b.userId?.email?.toLowerCase().includes(term) ||
      b.customerAddress?.toLowerCase().includes(term) ||
      b.providerId?.businessName?.toLowerCase().includes(term) ||
      b.serviceId?.name?.toLowerCase().includes(term) ||
      b.status?.toLowerCase().includes(term)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-purple-900 to-indigo-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-purple-300 text-xs font-bold uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            Platform Super-Admin Console
          </div>
          <h1 className="text-2xl sm:text-3xl font-black">
            Bengaluru Hyper-Local Service Operations
          </h1>
          <p className="text-xs sm:text-sm text-purple-200 mt-1">
            View registered customers, monitor bookings stream, and audit partner credentials.
          </p>
        </div>

        <button
          onClick={() => loadAdminData(true)}
          disabled={refreshing}
          className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition flex items-center gap-2 self-start md:self-auto border border-white/20"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh Live Data
        </button>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div 
          onClick={() => setActiveTab('customers')}
          className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1 cursor-pointer hover:border-purple-400 transition"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Registered Customers</span>
            <Users className="w-4 h-4 text-purple-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{stats?.totalUsers || users.length}</p>
          <span className="text-[11px] text-purple-600 font-semibold">Click to view all customers →</span>
        </div>

        <div 
          onClick={() => setActiveTab('providers')}
          className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1 cursor-pointer hover:border-emerald-400 transition"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Service Providers</span>
            <Briefcase className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{stats?.totalProviders || 0}</p>
          <span className="text-[11px] text-emerald-600 font-semibold">Across all Bengaluru hubs</span>
        </div>

        <div 
          onClick={() => setActiveTab('bookings')}
          className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1 cursor-pointer hover:border-sky-400 transition"
        >
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Total Bookings</span>
            <Calendar className="w-4 h-4 text-sky-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{stats?.totalBookings || 0}</p>
          <span className="text-[11px] text-slate-400">
            {stats?.completedBookings || 0} completed
          </span>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-xs space-y-1">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-bold uppercase tracking-wider">Gross GMV</span>
            <IndianRupee className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">₹{stats?.totalRevenue || 0}</p>
          <span className="text-[11px] text-slate-400">Completed jobs value</span>
        </div>
      </div>

      {/* Tabs & Search Row */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-3">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {/* TAB 1: Customers */}
          <button
            onClick={() => setActiveTab('customers')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'customers'
                ? 'bg-purple-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Users className="w-4 h-4" />
            Customers Directory ({users.length})
          </button>

          {/* TAB 2: Providers */}
          <button
            onClick={() => setActiveTab('providers')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'providers'
                ? 'bg-purple-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Providers Directory ({providers.length})
          </button>

          {/* TAB 3: All Bookings */}
          <button
            onClick={() => setActiveTab('bookings')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 whitespace-nowrap ${
              activeTab === 'bookings'
                ? 'bg-purple-900 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Calendar className="w-4 h-4" />
            All Bookings ({bookings.length})
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search customers, emails, bookings..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* TAB 1: CUSTOMERS DIRECTORY TABLE */}
      {activeTab === 'customers' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Registered Bengaluru Customers</h3>
              <p className="text-xs text-slate-400">
                Customer profiles, contact details, total orders placed, and lifetime spend
              </p>
            </div>
            <span className="text-xs font-semibold px-2.5 py-1 bg-purple-50 text-purple-800 rounded-lg">
              {filteredUsers.length} Customers Found
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="p-4">Customer Name</th>
                  <th className="p-4">Email Address</th>
                  <th className="p-4">Phone Number</th>
                  <th className="p-4">Registered On</th>
                  <th className="p-4">Total Bookings</th>
                  <th className="p-4">Total Spent</th>
                  <th className="p-4 text-right">Customer Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((u) => (
                  <tr key={u._id} className="hover:bg-slate-50/60 transition">
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-800 font-bold text-xs flex items-center justify-center border border-purple-200">
                          {u.name?.charAt(0) || 'C'}
                        </div>
                        <div>
                          <p className="font-bold text-slate-900">{u.name}</p>
                          <span className="text-[10px] text-slate-400">ID: {u._id.slice(-6)}</span>
                        </div>
                      </div>
                    </td>

                    <td className="p-4">
                      <span className="text-slate-700 flex items-center gap-1">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        {u.email}
                      </span>
                    </td>

                    <td className="p-4 font-medium text-slate-700">
                      {u.phone ? (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3.5 h-3.5 text-slate-400" />
                          {u.phone}
                        </span>
                      ) : (
                        <span className="text-slate-400 italic">Not provided</span>
                      )}
                    </td>

                    <td className="p-4 text-slate-600">
                      {new Date(u.createdAt).toLocaleDateString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </td>

                    <td className="p-4">
                      <span className="inline-block px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-800">
                        {u.bookingsCount || 0} bookings
                      </span>
                    </td>

                    <td className="p-4 font-bold text-emerald-700">
                      ₹{u.totalSpent || 0}
                    </td>

                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleViewCustomerDetails(u._id)}
                        className="px-3.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-800 font-bold text-xs rounded-xl border border-purple-200 transition inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        View History & Address
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: PROVIDERS DIRECTORY TABLE */}
      {activeTab === 'providers' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Partner Providers & Verification</h3>
            <span className="text-xs text-slate-400">Total: {filteredProviders.length}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="p-4">Provider / Business</th>
                  <th className="p-4">Category</th>
                  <th className="p-4">Locality</th>
                  <th className="p-4">Map Coordinates</th>
                  <th className="p-4">Rating</th>
                  <th className="p-4">Moderation Status</th>
                  <th className="p-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredProviders.map((p) => (
                  <tr key={p._id} className="hover:bg-slate-50/60 transition">
                    <td className="p-4">
                      <p className="font-bold text-slate-900">{p.businessName}</p>
                      <p className="text-[11px] text-slate-400">{p.userId?.email}</p>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-slate-700">{p.category}</span>
                    </td>
                    <td className="p-4 text-slate-600">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {p.area}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-[11px] text-slate-500">
                      ({p.fakeX}%, {p.fakeY}%)
                    </td>
                    <td className="p-4 font-bold text-amber-500">
                      {p.rating} ★ <span className="text-slate-400 font-normal">({p.reviewsCount})</span>
                    </td>
                    <td className="p-4">
                      {p.isApproved ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          Active / Approved
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                          Suspended
                        </span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <button
                        onClick={() => handleToggleApproval(p._id)}
                        className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                          p.isApproved
                            ? 'bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200'
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200'
                        }`}
                      >
                        {p.isApproved ? 'Suspend' : 'Approve'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: BOOKINGS STREAM TABLE */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Platform Bookings Stream</h3>
              <p className="text-xs text-slate-400">Complete customer contact, destination address, and status</p>
            </div>
            <span className="text-xs text-slate-400">Total: {filteredBookings.length}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-400 font-bold uppercase tracking-wider border-b border-slate-100">
                <tr>
                  <th className="p-4">Customer Details</th>
                  <th className="p-4">Provider</th>
                  <th className="p-4">Service</th>
                  <th className="p-4">Date & Slot</th>
                  <th className="p-4">Delivery Address in Bengaluru</th>
                  <th className="p-4">Fee</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredBookings.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/60 transition">
                    <td className="p-4">
                      <p className="font-bold text-slate-900">{b.userId?.name}</p>
                      <p className="text-[11px] text-slate-600 flex items-center gap-1">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {b.customerPhone || b.userId?.phone || 'No phone'}
                      </p>
                      <p className="text-[10px] text-slate-400">{b.userId?.email}</p>
                    </td>
                    <td className="p-4">
                      <p className="font-semibold text-slate-800">{b.providerId?.businessName}</p>
                      <p className="text-[11px] text-slate-400">{b.providerId?.area}</p>
                    </td>
                    <td className="p-4 font-semibold text-purple-700">{b.serviceId?.name}</td>
                    <td className="p-4 text-slate-600">
                      {b.date} • {b.timeSlot}
                    </td>
                    <td className="p-4 text-slate-600 max-w-xs truncate" title={b.customerAddress}>
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        {b.customerAddress}
                      </span>
                    </td>
                    <td className="p-4 font-extrabold text-slate-900">₹{b.totalPrice}</td>
                    <td className="p-4">
                      <span
                        className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          b.status === 'confirmed'
                            ? 'bg-sky-50 text-sky-700 border border-sky-200'
                            : b.status === 'completed'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : b.status === 'cancelled'
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {b.status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* CUSTOMER DETAILS & BOOKING HISTORY MODAL */}
      {selectedCustomer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
          <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[90vh] flex flex-col">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-purple-50/60">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-purple-200 text-purple-900 font-black text-lg flex items-center justify-center shadow-xs">
                  {selectedCustomer.user?.name?.charAt(0) || 'C'}
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Customer: {selectedCustomer.user?.name}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                    <span className="flex items-center gap-1">
                      <Mail className="w-3.5 h-3.5 text-purple-600" />
                      {selectedCustomer.user?.email}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-purple-600" />
                      {selectedCustomer.user?.phone || 'No phone recorded'}
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setSelectedCustomer(null)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Summary Stats */}
              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Total Bookings</span>
                  <p className="text-lg font-black text-slate-900">{selectedCustomer.bookings?.length || 0}</p>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Member Since</span>
                  <p className="text-sm font-bold text-slate-800">
                    {new Date(selectedCustomer.user?.createdAt).toLocaleDateString('en-IN', {
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Total Spend</span>
                  <p className="text-lg font-black text-emerald-600">
                    ₹{selectedCustomer.bookings?.filter(b => b.status === 'completed').reduce((sum, b) => sum + (b.totalPrice || 0), 0)}
                  </p>
                </div>
              </div>

              {/* Booking History Table */}
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-purple-600" />
                  Service Booking History
                </h4>

                {selectedCustomer.bookings && selectedCustomer.bookings.length > 0 ? (
                  <div className="space-y-3">
                    {selectedCustomer.bookings.map((b) => (
                      <div
                        key={b._id}
                        className="p-4 rounded-2xl border border-slate-200 space-y-2 bg-slate-50/50"
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-xs font-bold text-slate-900">
                              {b.serviceId?.name}
                            </span>
                            <span className="text-xs text-slate-400 ml-2">
                              with {b.providerId?.businessName} ({b.providerId?.area})
                            </span>
                          </div>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              b.status === 'confirmed'
                                ? 'bg-sky-50 text-sky-700'
                                : b.status === 'completed'
                                ? 'bg-emerald-50 text-emerald-700'
                                : b.status === 'cancelled'
                                ? 'bg-rose-50 text-rose-700'
                                : 'bg-amber-50 text-amber-700'
                            }`}
                          >
                            {b.status.toUpperCase()}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2 pt-1 border-t border-slate-200/60">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            {b.date} • {b.timeSlot}
                          </span>
                          <span className="font-extrabold text-slate-900">₹{b.totalPrice}</span>
                        </div>

                        <div className="text-[11px] text-slate-600 flex items-start gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
                          <span>{b.customerAddress}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-400 italic">No bookings recorded for this customer yet.</p>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setSelectedCustomer(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
              >
                Close Customer File
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
