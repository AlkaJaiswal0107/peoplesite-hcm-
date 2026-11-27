import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MapPin,
  Terminal,
  UserCircle,
  ChevronRight,
  Palette,
  FileText,
  Navigation,
  Radar,
  Loader2,
  Globe
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { cn } from '../../../utils/cn';

const LocationModal = ({ isOpen, onClose, locationToEdit = null }) => {
  const { users, locations, addLocation, updateLocation } = useAdmin();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    code: '',
    head: '',
    address: '',
    city: '',
    state: '',
    country: 'United States',
    latitude: '37.7749',
    longitude: '-122.4194',
    geofenceRadiusMeters: 250,
    description: '',
    color: '#4f46e5',
    status: 'Active',
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (locationToEdit) {
      setFormData({
        name: locationToEdit.name || '',
        code: locationToEdit.code || '',
        head: locationToEdit.head || '',
        address: locationToEdit.address || '',
        city: locationToEdit.city || '',
        state: locationToEdit.state || '',
        country: locationToEdit.country || 'United States',
        latitude: locationToEdit.latitude ?? '37.7749',
        longitude: locationToEdit.longitude ?? '-122.4194',
        geofenceRadiusMeters: locationToEdit.geofenceRadiusMeters || 250,
        description: locationToEdit.description || '',
        color: locationToEdit.color || '#4f46e5',
        status: locationToEdit.status || 'Active',
      });
    } else {
      setFormData({
        name: '',
        code: '',
        head: '',
        address: '',
        city: '',
        state: '',
        country: 'United States',
        latitude: '37.7749',
        longitude: '-122.4194',
        geofenceRadiusMeters: 250,
        description: '',
        color: '#4f46e5',
        status: 'Active',
      });
    }
    setErrors({});
  }, [locationToEdit, isOpen]);

  const eligibleSupervisors = useMemo(() => {
    return (users || []).filter((u) => {
      const role = (u.role || '').toLowerCase();
      return u.status === 'Active' && !role.includes('candidate');
    });
  }, [users]);

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = 'Location name is required';
    } else if (formData.name.trim().length < 2) {
      newErrors.name = 'Location name must be at least 2 characters';
    }

    if (!formData.code.trim()) {
      newErrors.code = 'Location code is required';
    } else {
      const isDuplicate = (locations || []).some(
        (l) => (!locationToEdit || l.id !== locationToEdit.id) && (l.code || '').trim().toLowerCase() === formData.code.trim().toLowerCase()
      );
      if (isDuplicate) {
        newErrors.code = 'Location code must be unique';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      if (locationToEdit) {
        await updateLocation(locationToEdit.id, formData);
      } else {
        await addLocation(formData);
      }
      onClose();
    } catch {
      // handled by context
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const updated = { ...prev, [name]: value };
      if (name === 'name' && !locationToEdit && (!prev.code || prev.code.startsWith('LOC-'))) {
        const prefix = value.replace(/[^a-zA-Z0-9]/g, '').slice(0, 3).toUpperCase();
        updated.code = prefix ? `LOC-${prefix}` : '';
      }
      return updated;
    });
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  const handleUseCurrentCoordinates = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setFormData((prev) => ({
          ...prev,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }));
      },
      () => {
        // Fallback silently if browser blocks GPS
      }
    );
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 15 }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative w-full max-w-lg sm:max-w-xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden z-10 my-auto flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
              <div className="flex items-center gap-4">
                <div
                  className="w-11 h-11 rounded-2xl text-white flex items-center justify-center shadow-md transition-colors"
                  style={{ backgroundColor: formData.color || '#4f46e5' }}
                >
                  <MapPin size={22} />
                </div>
                <div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                    {locationToEdit ? 'Edit Location' : 'Add Deployment Location'}
                  </h2>
                  <p className="text-[11px] font-bold text-primary-600 dark:text-primary-400 uppercase tracking-wider mt-0.5">
                    Client Site & Geofence Setup
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex flex-col flex-1 overflow-y-auto">
              <div className="p-5 sm:p-6 space-y-5">
                <div className="space-y-1.5">
                  <label className="form-label text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                    Location / Client Site Name <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative group">
                    <MapPin className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" size={18} />
                    <input
                      type="text"
                      name="name"
                      required
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="e.g. Downtown Client Hub, North Warehouse"
                      className={cn('input-field pl-11', errors.name && 'border-rose-400 focus:ring-rose-400')}
                    />
                  </div>
                  {errors.name && <p className="text-xs text-rose-500 font-medium">{errors.name}</p>}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="form-label text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                      Location Code <span className="text-rose-500">*</span>
                    </label>
                    <div className="relative group">
                      <Terminal className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                      <input
                        type="text"
                        name="code"
                        required
                        value={formData.code}
                        onChange={handleChange}
                        placeholder="LOC-DCH"
                        maxLength={14}
                        className={cn('input-field pl-11 uppercase font-mono', errors.code && 'border-rose-400 focus:ring-rose-400')}
                      />
                    </div>
                    {errors.code && <p className="text-xs text-rose-500 font-medium">{errors.code}</p>}
                  </div>

                  <div className="space-y-1.5">
                    <label className="form-label text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                      Site Supervisor / Lead
                    </label>
                    <div className="relative group">
                      <UserCircle className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                      <select
                        name="head"
                        value={formData.head}
                        onChange={handleChange}
                        className="select-field pl-11 cursor-pointer"
                      >
                        <option value="">Not Assigned</option>
                        {eligibleSupervisors.map((u) => (
                          <option key={u.id} value={u.name}>
                            {u.name} {u.role ? `(${u.role})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Address & City */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="form-label text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                      Street Address
                    </label>
                    <input
                      type="text"
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      placeholder="100 Pine Street, Suite 400"
                      className="input-field"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="form-label text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                      City & Region
                    </label>
                    <div className="relative">
                      <Globe className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={16} />
                      <input
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="San Francisco"
                        className="input-field pl-10"
                      />
                    </div>
                  </div>
                </div>

                {/* Geofence Coordinates & Radius */}
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Radar size={16} className="text-primary-600 dark:text-primary-400" />
                      <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                        Attendance Geofence Settings
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleUseCurrentCoordinates}
                      className="text-[11px] font-bold text-primary-600 dark:text-primary-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Navigation size={12} />
                      <span>Use My GPS</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Latitude</label>
                      <input
                        type="number"
                        step="any"
                        name="latitude"
                        value={formData.latitude}
                        onChange={handleChange}
                        className="input-field h-10 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Longitude</label>
                      <input
                        type="number"
                        step="any"
                        name="longitude"
                        value={formData.longitude}
                        onChange={handleChange}
                        className="input-field h-10 text-xs font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Radius (meters)</label>
                      <input
                        type="number"
                        min={50}
                        max={5000}
                        name="geofenceRadiusMeters"
                        value={formData.geofenceRadiusMeters}
                        onChange={handleChange}
                        className="input-field h-10 text-xs font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Color & Status */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="form-label text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                      Location Accent Color
                    </label>
                    <div className="relative group">
                      <Palette className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" size={18} />
                      <div className="flex items-center gap-3 input-field pl-11 h-[44px]">
                        <input
                          type="color"
                          name="color"
                          value={formData.color}
                          onChange={handleChange}
                          className="w-7 h-7 rounded-lg border-0 cursor-pointer p-0 bg-transparent"
                        />
                        <span className="text-xs font-mono font-bold text-slate-700 dark:text-slate-300 uppercase">
                          {formData.color}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="form-label text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                      Location Status
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {['Active', 'Inactive', 'Archived'].map((s) => (
                        <button
                          key={s}
                          type="button"
                          onClick={() => setFormData((prev) => ({ ...prev, status: s }))}
                          className={cn(
                            'py-2.5 px-2 rounded-xl font-bold text-xs transition-all border text-center cursor-pointer',
                            formData.status === s
                              ? 'bg-primary-600 text-white border-primary-600 shadow-sm'
                              : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700'
                          )}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="form-label text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 block">
                    Site Notes & Instructions
                  </label>
                  <div className="relative group">
                    <FileText className="absolute left-3.5 top-3.5 text-slate-400 pointer-events-none" size={18} />
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows={2}
                      placeholder="Client site requirements, shift check-in instructions..."
                      className="textarea-field pl-11 min-h-[75px]"
                    />
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center justify-end gap-3 mt-auto">
                <button type="button" onClick={onClose} className="btn-secondary" disabled={isSubmitting}>
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
                  {isSubmitting && <Loader2 size={16} className="animate-spin" />}
                  <span>{locationToEdit ? 'Save Changes' : 'Create Location'}</span>
                  {!isSubmitting && <ChevronRight size={16} />}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default LocationModal;
