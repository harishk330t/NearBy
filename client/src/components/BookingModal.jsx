import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { 
  X, 
  Calendar, 
  Clock, 
  MapPin, 
  Phone, 
  FileText, 
  CheckCircle, 
  AlertCircle,
  IndianRupee,
  Loader2
} from 'lucide-react';

const TIME_SLOTS = [
  '09:00 AM - 10:30 AM',
  '11:00 AM - 12:30 PM',
  '02:00 PM - 03:30 PM',
  '04:00 PM - 05:30 PM',
  '06:00 PM - 07:30 PM',
];

const BookingModal = ({ provider, initialService = null, isOpen, onClose, onSuccess }) => {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [date, setDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(TIME_SLOTS[0]);
  const [address, setAddress] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetchingServices, setFetchingServices] = useState(false);
  const [error, setError] = useState('');
  const [bookingDone, setBookingDone] = useState(false);

  // Set minimum date to today (YYYY-MM-DD)
  const todayStr = new Date().toISOString().split('T')[0];

  useEffect(() => {
    if (!isOpen || !provider) return;

    setDate(todayStr);
    setError('');
    setBookingDone(false);

    // If services passed with provider
    if (provider.services && provider.services.length > 0) {
      setServices(provider.services);
      setSelectedServiceId(initialService?._id || provider.services[0]._id);
    } else {
      // Fetch services for this provider
      const fetchServices = async () => {
        setFetchingServices(true);
        try {
          const res = await api.get(`/services?providerId=${provider._id}`);
          setServices(res.data);
          if (res.data.length > 0) {
            setSelectedServiceId(initialService?._id || res.data[0]._id);
          }
        } catch (err) {
          console.error('Failed to load services:', err);
        } finally {
          setFetchingServices(false);
        }
      };
      fetchServices();
    }
  }, [isOpen, provider, initialService]);

  if (!isOpen || !provider) return null;

  const selectedService = services.find((s) => s._id === selectedServiceId) || services[0];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate('/login?redirect=book');
      return;
    }

    if (!selectedServiceId) {
      setError('Please select a service');
      return;
    }
    if (!date) {
      setError('Please choose a date');
      return;
    }
    if (!address.trim()) {
      setError('Please enter your Bengaluru service address');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await api.post('/bookings', {
        providerId: provider._id,
        serviceId: selectedServiceId,
        date,
        timeSlot,
        customerAddress: address,
        customerPhone: phone,
        customerNotes: notes,
      });

      setBookingDone(true);
      if (onSuccess) {
        onSuccess(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to complete booking. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden max-h-[92vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Book Service Appointment</h3>
            <p className="text-xs text-slate-500">
              with <span className="font-semibold text-blue-700">{provider.businessName}</span> ({provider.area})
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-5 flex-1">
          {bookingDone ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 mx-auto flex items-center justify-center shadow-inner">
                <CheckCircle className="w-10 h-10" />
              </div>
              <div>
                <h4 className="text-xl font-bold text-slate-900">Booking Confirmed!</h4>
                <p className="text-sm text-slate-600 mt-1 max-w-sm mx-auto">
                  Your appointment request for <span className="font-semibold">{selectedService?.name}</span> on <span className="font-semibold">{date}</span> at <span className="font-semibold">{timeSlot}</span> has been scheduled.
                </p>
              </div>
              <div className="bg-blue-50 text-blue-800 p-4 rounded-2xl text-xs space-y-1 text-left border border-blue-200/80">
                <p>• Status: <span className="font-bold">Pending Confirmation</span> by Provider</p>
                <p>• Area: <span className="font-bold">{provider.area}, Bengaluru</span></p>
                <p>• Total Amount to pay: <span className="font-bold">₹{selectedService?.price}</span> (Cash or UPI upon service completion)</p>
              </div>
              <div className="pt-2 flex items-center justify-center gap-3">
                <button
                  onClick={() => {
                    onClose();
                    navigate('/dashboard');
                  }}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold rounded-xl shadow-md transition"
                >
                  View in My Bookings
                </button>
                <button
                  onClick={onClose}
                  className="px-4 py-2.5 border border-slate-200 text-slate-700 text-sm font-semibold rounded-xl hover:bg-slate-50 transition"
                >
                  Close
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="flex items-center gap-2 p-3 bg-red-50 text-red-700 rounded-xl text-xs border border-red-200">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Service Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Select Service
                </label>
                {fetchingServices ? (
                  <div className="flex items-center gap-2 text-xs text-slate-500 py-2">
                    <Loader2 className="w-4 h-4 animate-spin text-blue-600" />
                    Loading available services...
                  </div>
                ) : services.length > 0 ? (
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {services.map((svc) => (
                      <label
                        key={svc._id}
                        className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition ${
                          selectedServiceId === svc._id
                            ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="service"
                            checked={selectedServiceId === svc._id}
                            onChange={() => setSelectedServiceId(svc._id)}
                            className="text-blue-600 focus:ring-blue-500 h-4 w-4"
                          />
                          <div>
                            <p className="text-sm font-bold text-slate-800">{svc.name}</p>
                            <p className="text-[11px] text-slate-500">{svc.duration}</p>
                          </div>
                        </div>
                        <span className="text-sm font-extrabold text-slate-900">₹{svc.price}</span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500 italic">No specific services listed. General consultation will apply.</p>
                )}
              </div>

              {/* Date & Time Slot */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-500" /> Appointment Date
                  </label>
                  <input
                    type="date"
                    min={todayStr}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-500" /> Preferred Slot
                  </label>
                  <select
                    value={timeSlot}
                    onChange={(e) => setTimeSlot(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
                  >
                    {TIME_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Customer Address in Bengaluru */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-500" /> Service Location (Bengaluru)
                </label>
                <input
                  type="text"
                  placeholder="e.g. Flat 402, Sunset Apartments, 5th Cross, Koramangala"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>

              {/* Phone & Notes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-slate-500" /> Contact Phone
                  </label>
                  <input
                    type="tel"
                    placeholder="+91 98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                    <FileText className="w-3.5 h-3.5 text-slate-500" /> Special Note (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bring extra wiring cable"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                  />
                </div>
              </div>

              {/* Total Price Summary */}
              {selectedService && (
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200/80 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-500">Service Fee:</span>
                    <span className="font-bold text-slate-800 ml-1">{selectedService.name}</span>
                  </div>
                  <span className="text-base font-extrabold text-blue-600">₹{selectedService.price}</span>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800 rounded-xl border border-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition flex items-center gap-1.5 disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Confirming...
                    </>
                  ) : (
                    'Confirm Booking'
                  )}
                </button>
              </div>
            </form>
          )}
        </div>

      </div>
    </div>
  );
};

export default BookingModal;
