import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, MapPin, Award, Calendar, ChevronRight } from 'lucide-react';
import { CATEGORIES } from '../data/localities';

const ProviderCard = ({
  provider,
  isSelected = false,
  onSelect = null,
  onBook = null,
}) => {
  const navigate = useNavigate();

  const categoryDef = CATEGORIES.find(
    (c) => c.name.toLowerCase() === (provider.category || '').toLowerCase()
  );

  return (
    <div
      onClick={() => onSelect && onSelect(provider)}
      className={`group relative bg-white rounded-2xl p-5 border transition-all duration-200 cursor-pointer ${
        isSelected
          ? 'border-blue-500 ring-2 ring-blue-500/20 shadow-lg'
          : 'border-slate-200/80 hover:border-blue-300 hover:shadow-md'
      }`}
    >
      <div className="flex items-start gap-4">
        {/* Provider Photo */}
        <div className="relative shrink-0">
          <img
            src={
              provider.image ||
              'https://images.unsplash.com/photo-1581578731548-c64695cc6952?auto=format&fit=crop&w=300&q=80'
            }
            alt={provider.businessName}
            className="w-20 h-20 rounded-2xl object-cover border border-slate-100 shadow-xs group-hover:scale-102 transition-transform"
          />
          <div className="absolute -bottom-1 -right-1 bg-white p-0.5 rounded-full shadow-xs">
            <span
              className={`block w-3 h-3 rounded-full ${
                categoryDef?.color || 'bg-blue-500'
              }`}
            />
          </div>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                categoryDef?.light || 'bg-blue-50 text-blue-700'
              }`}
            >
              {provider.category}
            </span>

            {/* Experience badge */}
            <span className="text-[11px] text-slate-400 font-medium flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-slate-400" />
              {provider.experienceYears || 3}+ yrs exp
            </span>
          </div>

          <h3 className="text-base font-bold text-slate-900 mt-1 truncate group-hover:text-blue-700 transition">
            {provider.businessName}
          </h3>

          <div className="flex flex-wrap items-center gap-2 mt-1 text-xs">
            {/* Rating */}
            <div className="flex items-center gap-1 bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded-md font-semibold border border-amber-200/60">
              <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
              <span>{provider.rating || '4.8'}</span>
              <span className="text-amber-600 font-normal">
                ({provider.reviewsCount || 0})
              </span>
            </div>

            {/* Locality */}
            <div className="flex items-center gap-1 text-slate-500 font-medium">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{provider.area}</span>
            </div>
          </div>

          <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
            {provider.description}
          </p>
        </div>
      </div>

      {/* Card Action Footer */}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
        <div>
          <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
            Starting Price
          </span>
          <p className="text-sm font-extrabold text-slate-900">
            {provider.priceRange || '₹299 onwards'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/provider/${provider._id}`);
            }}
            className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700 hover:bg-blue-50 rounded-xl border border-slate-200 transition"
          >
            View Details
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (onBook) {
                onBook(provider);
              } else {
                navigate(`/provider/${provider._id}?action=book`);
              }
            }}
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-xs transition flex items-center gap-1.5"
          >
            <Calendar className="w-3.5 h-3.5" />
            Book
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProviderCard;
