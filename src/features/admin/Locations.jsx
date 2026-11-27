import React, { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  MapPin,
  Search,
  Plus,
  Download,
  Filter,
  Users,
  UserCircle,
  Archive,
  Edit3,
  Trash2,
  RefreshCw,
  X,
  Radar
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { cn } from '../../utils/cn';
import LocationModal from './components/LocationModal';
import ConfirmDialog from './components/ConfirmDialog';
import PermissionGate from '../../shared/components/common/PermissionGate';
import PageHeader from '../../shared/components/ui/PageHeader';

const Locations = () => {
  const { locations, users, deleteLocation, updateLocation, fetchLocations, showToast } = useAdmin();

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [locToEdit, setLocToEdit] = useState(null);
  const [locToDelete, setLocToDelete] = useState(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const load = async () => {
      if (locations.length === 0) {
        setIsLoading(true);
        try {
          await fetchLocations();
        } finally {
          if (isMounted) setIsLoading(false);
        }
      }
    };
    load();
    return () => {
      isMounted = false;
    };
  }, [fetchLocations, locations.length]);

  const enrichedLocations = useMemo(() => {
    return (locations || []).map((loc) => {
      const assignedCount = (users || []).filter(
        (u) => u.locationId === loc.id || (u.location && u.location.toLowerCase() === loc.name?.toLowerCase())
      ).length;
      return {
        ...loc,
        employees: assignedCount,
      };
    });
  }, [locations, users]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await fetchLocations();
      showToast('Locations updated successfully', 'success');
    } finally {
      setIsRefreshing(false);
    }
  };

  const filteredLocations = useMemo(() => {
    const q = searchTerm.toLowerCase().trim();
    return enrichedLocations.filter((l) => {
      const matchesSearch =
        !q ||
        l.name?.toLowerCase().includes(q) ||
        (l.code || '').toLowerCase().includes(q) ||
        (l.head || '').toLowerCase().includes(q) ||
        (l.city || '').toLowerCase().includes(q) ||
        (l.address || '').toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'All Status' || l.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [enrichedLocations, searchTerm, statusFilter]);

  const handleExport = () => {
    if (filteredLocations.length === 0) {
      showToast('No location records found to export', 'error');
      return;
    }
    const headers = ['Location Name', 'Code', 'Supervisor', 'City', 'Address', 'Geofence (m)', 'Employees', 'Status'];
    const rows = filteredLocations.map((l) => [
      `"${(l.name || '').replace(/"/g, '""')}"`,
      `"${(l.code || '').replace(/"/g, '""')}"`,
      `"${(l.head || 'Not Assigned').replace(/"/g, '""')}"`,
      `"${(l.city || '').replace(/"/g, '""')}"`,
      `"${(l.address || '').replace(/"/g, '""')}"`,
      l.geofenceRadiusMeters || 250,
      l.employees || 0,
      `"${l.status || 'Active'}"`,
    ]);
    const csvContent = '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `locations_export_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('Locations list exported to CSV successfully!', 'success');
  };

  const totalDeployedEmployees = useMemo(
    () => enrichedLocations.reduce((sum, l) => sum + (Number(l.employees) || 0), 0),
    [enrichedLocations]
  );

  const assignedSupervisorsCount = useMemo(
    () =>
      enrichedLocations.filter(
        (l) => l.head && l.head.trim() !== '' && l.head.toLowerCase() !== 'not assigned' && l.head.toLowerCase() !== 'none'
      ).length,
    [enrichedLocations]
  );

  const stats = [
    {
      label: 'Total Locations',
      value: enrichedLocations.length,
      icon: MapPin,
      color: 'text-indigo-600 dark:text-indigo-400',
      bg: 'bg-indigo-50 dark:bg-indigo-950/30',
    },
    {
      label: 'Deployed Staff',
      value: totalDeployedEmployees,
      icon: Users,
      color: 'text-emerald-600 dark:text-emerald-400',
      bg: 'bg-emerald-50 dark:bg-emerald-950/30',
    },
    {
      label: 'Site Supervisors',
      value: `${assignedSupervisorsCount} / ${enrichedLocations.length}`,
      icon: UserCircle,
      color: 'text-amber-600 dark:text-amber-400',
      bg: 'bg-amber-50 dark:bg-amber-950/30',
    },
  ];

  const handleDeleteConfirm = async () => {
    if (!locToDelete) return;
    if (locToDelete.employees > 0) {
      showToast(`Cannot delete: ${locToDelete.employees} employee(s) are deployed at this location.`, 'error');
      setLocToDelete(null);
      return;
    }
    const ok = await deleteLocation(locToDelete.id);
    if (ok) setLocToDelete(null);
  };

  return (
    <div className="space-y-8 pb-12 animate-fade-in focus:outline-none">
      <PageHeader
        title="Locations"
        description="Manage client deployment sites, site supervisors, and geofence boundaries"
        actions={
          <>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing || isLoading}
              className="btn-secondary whitespace-nowrap cursor-pointer"
              title="Refresh location records"
            >
              <RefreshCw size={16} className={cn(isRefreshing && 'animate-spin text-primary-600')} />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <PermissionGate module="locations" action="view">
              <button
                type="button"
                onClick={handleExport}
                className="btn-secondary whitespace-nowrap cursor-pointer"
                title="Export current locations to CSV"
              >
                <Download size={16} />
                <span className="hidden sm:inline">Export CSV</span>
              </button>
            </PermissionGate>

            <PermissionGate module="locations" action="create">
              <button
                type="button"
                onClick={() => {
                  setLocToEdit(null);
                  setIsAddModalOpen(true);
                }}
                className="btn-primary whitespace-nowrap cursor-pointer"
              >
                <Plus size={18} />
                <span>Add Location</span>
              </button>
            </PermissionGate>
          </>
        }
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {stats.map((stat, idx) => (
          <motion.div
            key={idx}
            whileHover={{ y: -2 }}
            className="card p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-soft"
          >
            <div className="flex items-center gap-4">
              <div className={cn('p-3.5 rounded-2xl flex items-center justify-center shadow-xs', stat.bg, stat.color)}>
                <stat.icon size={26} />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-1">
                  {stat.label}
                </p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                  {stat.value}
                </h3>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Filter & Search Bar */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="relative flex-1 text-slate-400">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" size={18} />
            <input
              type="text"
              placeholder="Search by location name, code, city, address, or supervisor..."
              className="input-field pl-11 h-[44px] w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300 cursor-pointer"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <div className="flex items-center gap-3">
            <div className="relative min-w-[160px] group">
              <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 pointer-events-none" size={16} />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="select-field pl-11 cursor-pointer h-[44px] text-xs font-semibold"
              >
                <option value="All Status">All Status</option>
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block card p-0 border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-2xl shadow-soft overflow-hidden">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left hcm-table min-w-[740px]">
              <thead className="hcm-thead">
                <tr className="bg-slate-50/70 dark:bg-slate-800/50 hcm-tr border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-4 text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider hcm-th">
                    Location Name
                  </th>
                  <th className="px-6 py-4 text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider text-center hcm-th">
                    Code
                  </th>
                  <th className="px-6 py-4 text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider text-center hcm-th">
                    Supervisor
                  </th>
                  <th className="px-6 py-4 text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider text-center hcm-th">
                    Geofence
                  </th>
                  <th className="px-6 py-4 text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider text-center hcm-th">
                    Deployed Staff
                  </th>
                  <th className="px-6 py-4 text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider text-center hcm-th">
                    Status
                  </th>
                  <th className="px-6 py-4 text-right text-[11px] uppercase font-bold text-slate-400 dark:text-slate-500 tracking-wider hcm-th">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {filteredLocations.length > 0 ? (
                  filteredLocations.map((loc) => (
                    <tr key={loc.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                      <td className="px-6 py-4 hcm-td">
                        <div className="flex items-center gap-3.5">
                          <div
                            className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold shadow-xs shrink-0"
                            style={{ backgroundColor: loc.color || '#4f46e5' }}
                          >
                            <MapPin size={18} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white tracking-tight truncate">
                              {loc.name}
                            </p>
                            <p className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-0.5 truncate">
                              {[loc.address, loc.city].filter(Boolean).join(', ') || 'Client Site'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-center hcm-td">
                        <code className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 rounded-lg font-mono">
                          {loc.code || '—'}
                        </code>
                      </td>
                      <td className="px-6 py-4 text-center hcm-td">
                        {loc.head ? (
                          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-50 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 shadow-2xs">
                            <div className="w-5 h-5 rounded-full bg-gradient-to-tr from-indigo-600 to-primary-600 text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                              {(loc.head.trim()[0] || 'U').toUpperCase()}
                            </div>
                            <span className="text-xs font-bold text-slate-700 dark:text-slate-200 truncate max-w-[130px]">
                              {loc.head}
                            </span>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">Not Assigned</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-center hcm-td">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-primary-50 dark:bg-primary-950/30 text-primary-600 dark:text-primary-400">
                          <Radar size={12} />
                          <span>{loc.geofenceRadiusMeters || 250}m</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center hcm-td">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100/80 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
                          <Users size={13} className="text-slate-400 dark:text-slate-500" />
                          <span>{loc.employees || 0}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center hcm-td">
                        <span
                          className={cn(
                            'hcm-badge',
                            loc.status === 'Active' && 'hcm-badge-active',
                            loc.status === 'Inactive' && 'hcm-badge-inactive',
                            loc.status === 'Archived' && 'hcm-badge-archived'
                          )}
                        >
                          {loc.status || 'Active'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right hcm-td">
                        <div className="flex justify-end items-center gap-1">
                          <PermissionGate module="locations" action="edit">
                            <button
                              type="button"
                              onClick={() => {
                                setLocToEdit(loc);
                                setIsAddModalOpen(true);
                              }}
                              className="p-2 rounded-xl text-slate-400 hover:text-indigo-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              title="Edit Location"
                            >
                              <Edit3 size={17} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                updateLocation(loc.id, {
                                  status: loc.status === 'Archived' ? 'Active' : 'Archived',
                                })
                              }
                              className="p-2 rounded-xl text-slate-400 hover:text-amber-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              title={loc.status === 'Archived' ? 'Restore Location' : 'Archive Location'}
                            >
                              <Archive size={17} />
                            </button>
                          </PermissionGate>
                          <PermissionGate module="locations" action="delete">
                            <button
                              type="button"
                              onClick={() => setLocToDelete(loc)}
                              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                              title="Delete Location"
                            >
                              <Trash2 size={17} />
                            </button>
                          </PermissionGate>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr className="hcm-tr">
                    <td colSpan="7" className="px-8 py-16 text-center hcm-td">
                      <div className="flex flex-col items-center gap-3">
                        <div className="w-14 h-14 rounded-2xl bg-slate-50 dark:bg-slate-800 flex items-center justify-center text-slate-300 dark:text-slate-600">
                          <MapPin size={28} />
                        </div>
                        <div>
                          <p className="text-base font-bold text-slate-800 dark:text-slate-200">
                            {searchTerm || statusFilter !== 'All Status' ? 'No matching locations found' : 'No locations configured yet'}
                          </p>
                          <p className="text-xs font-medium text-slate-400 dark:text-slate-500 mt-0.5">
                            Add client locations to deploy employees and enforce attendance geofencing
                          </p>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Mobile Cards View */}
        <div className="block md:hidden space-y-4">
          {filteredLocations.map((loc) => (
            <div key={loc.id} className="card p-5 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-2xl shadow-soft space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0"
                    style={{ backgroundColor: loc.color || '#4f46e5' }}
                  >
                    <MapPin size={18} />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-white text-sm">{loc.name}</h4>
                    <p className="text-xs text-slate-400">{[loc.address, loc.city].filter(Boolean).join(', ') || 'Client Site'}</p>
                  </div>
                </div>
                <span className="hcm-badge hcm-badge-active">{loc.status || 'Active'}</span>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span>Geofence: {loc.geofenceRadiusMeters || 250}m</span>
                <span>Staff: {loc.employees || 0}</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setLocToEdit(loc);
                    setIsAddModalOpen(true);
                  }}
                  className="btn-secondary flex-1 text-xs py-2"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => setLocToDelete(loc)}
                  className="btn-danger flex-1 text-xs py-2"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <LocationModal
        isOpen={isAddModalOpen}
        onClose={() => {
          setIsAddModalOpen(false);
          setLocToEdit(null);
        }}
        locationToEdit={locToEdit}
      />

      <ConfirmDialog
        isOpen={!!locToDelete}
        onClose={() => setLocToDelete(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Location"
        message={`Are you sure you want to remove "${locToDelete?.name}"?`}
        confirmText="Delete"
        type="danger"
      />
    </div>
  );
};

export default Locations;
