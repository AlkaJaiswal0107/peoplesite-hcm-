import React, { useState, useMemo } from 'react';
import {
  Users,
  MapPin,
  UserCheck,
  UserMinus,
  CheckSquare,
  Download,
  RefreshCw,
  Building2,
  FileText
} from 'lucide-react';
import { useHR } from '../../context/HRContext';
import StatCard from '../../shared/components/ui/StatCard';
import PageHeader from '../../shared/components/ui/PageHeader';

const Reports = () => {
  const {
    employees = [],
    onboarding = [],
    exits = [],
    pendingLeaves = [],
    refetch,
    showToast
  } = useHR();

  const [locationFilter, setLocationFilter] = useState('All Locations');
  const [deptFilter, setDeptFilter] = useState('All Departments');
  const [isRefreshing, setIsRefreshing] = useState(false);

  const locations = useMemo(() => {
    const set = new Set(employees.map((e) => e.location).filter(Boolean));
    return ['All Locations', ...Array.from(set).sort()];
  }, [employees]);

  const departments = useMemo(() => {
    const set = new Set(
      employees.map((e) => e.department?.name || e.department).filter(Boolean)
    );
    return ['All Departments', ...Array.from(set).sort()];
  }, [employees]);

  const filteredEmployees = useMemo(() => {
    return employees.filter((e) => {
      const dept = e.department?.name || e.department || 'General';
      const loc = e.location || 'Unassigned';
      const okLoc = locationFilter === 'All Locations' || loc === locationFilter;
      const okDept = deptFilter === 'All Departments' || dept === deptFilter;
      return okLoc && okDept;
    });
  }, [employees, locationFilter, deptFilter]);

  const locationBreakdown = useMemo(() => {
    const map = {};
    filteredEmployees.forEach((e) => {
      const loc = e.location || 'Unassigned';
      if (!map[loc]) map[loc] = { location: loc, total: 0, active: 0 };
      map[loc].total += 1;
      if ((e.status || 'Active').toLowerCase() === 'active' || e.isActive !== false) {
        map[loc].active += 1;
      }
    });
    return Object.values(map).sort((a, b) => b.total - a.total);
  }, [filteredEmployees]);

  const stats = useMemo(() => {
    const activeOnboarding = onboarding.filter((o) => o.status !== 'Completed').length;
    const pendingLeaveCount = pendingLeaves.filter((l) => (l.status || '').toUpperCase() === 'PENDING').length;
    const activeSites = new Set(filteredEmployees.map((e) => e.location).filter(Boolean)).size;
    return [
      {
        label: 'Filtered Workforce',
        value: String(filteredEmployees.length),
        trend: `${activeSites} active location${activeSites === 1 ? '' : 's'}`,
        icon: Users,
        color: 'text-indigo-600 dark:text-indigo-400',
        bg: 'bg-indigo-50 dark:bg-indigo-950/30',
      },
      {
        label: 'Onboarding In Progress',
        value: String(activeOnboarding),
        trend: `${onboarding.length} total records`,
        icon: UserCheck,
        color: 'text-emerald-600 dark:text-emerald-400',
        bg: 'bg-emerald-50 dark:bg-emerald-950/30',
      },
      {
        label: 'Pending Leave Approvals',
        value: String(pendingLeaveCount),
        trend: `${pendingLeaves.length} total requests`,
        icon: CheckSquare,
        color: 'text-amber-600 dark:text-amber-400',
        bg: 'bg-amber-50 dark:bg-amber-950/30',
      },
      {
        label: 'Exit & Offboarding',
        value: String(exits.length),
        trend: 'Clearance tracking',
        icon: UserMinus,
        color: 'text-rose-600 dark:text-rose-400',
        bg: 'bg-rose-50 dark:bg-rose-950/30',
      },
    ];
  }, [filteredEmployees, onboarding, pendingLeaves, exits]);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      if (refetch) await refetch();
      showToast('HR reports refreshed', 'success');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExportCSV = () => {
    const headers = ['Employee Name', 'Email', 'Role', 'Department', 'Location', 'Status'];
    const rows = filteredEmployees.map((e) => [
      `"${(e.fullName || e.name || 'Employee').replace(/"/g, '""')}"`,
      `"${(e.email || '').replace(/"/g, '""')}"`,
      `"${(e.role || 'Employee').replace(/"/g, '""')}"`,
      `"${(e.department?.name || e.department || 'General').replace(/"/g, '""')}"`,
      `"${(e.location || 'Unassigned').replace(/"/g, '""')}"`,
      `"${e.status || 'Active'}"`,
    ]);
    const csv = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const a = document.createElement('a');
    a.setAttribute('href', encodeURI(csv));
    a.setAttribute('download', `hr_workforce_location_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Workforce & Location Report exported!', 'success');
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-12 animate-fade-in text-left">
      <PageHeader
        title="HR Workforce & Location Reports"
        description="Site deployment headcount, onboarding progress, leaves, and offboarding summary"
        actions={
          <>
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="h-11 px-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw size={15} className={isRefreshing ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              className="btn-primary h-11 px-4 rounded-xl text-xs font-bold inline-flex items-center gap-2 cursor-pointer"
            >
              <Download size={15} />
              <span>Export CSV</span>
            </button>
          </>
        }
      />

      {/* Filters */}
      <div className="card p-4 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2">
          <MapPin size={15} className="text-primary-600" />
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="select-field h-10 text-xs font-bold min-w-[180px]"
          >
            {locations.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <Building2 size={15} className="text-slate-400" />
          <select
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            className="select-field h-10 text-xs font-bold min-w-[180px]"
          >
            {departments.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      {/* Location Deployment Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <MapPin size={17} className="text-primary-600" />
            <span>Headcount by Location</span>
          </h3>
          {locationBreakdown.length > 0 ? (
            <div className="space-y-3">
              {locationBreakdown.map((item) => {
                const pct = filteredEmployees.length ? Math.round((item.total / filteredEmployees.length) * 100) : 0;
                return (
                  <div key={item.location} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800 dark:text-slate-200">{item.location}</span>
                      <span className="font-bold text-slate-500">
                        {item.total} staff ({pct}%)
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div className="h-full bg-primary-600 rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-slate-400">No employees match the selected location filter.</p>
          )}
        </div>

        {/* Workforce Directory Snapshot */}
        <div className="card p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <FileText size={17} className="text-emerald-600" />
            <span>Deployed Workforce Roster ({filteredEmployees.length})</span>
          </h3>
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {filteredEmployees.map((emp) => (
              <div
                key={emp.id}
                className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 dark:text-white truncate">{emp.fullName || emp.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {emp.department?.name || emp.department || 'Operations'} • {emp.location || 'Unassigned'}
                  </p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400 shrink-0">
                  {emp.status || 'Active'}
                </span>
              </div>
            ))}
            {filteredEmployees.length === 0 && (
              <p className="text-xs text-slate-400">No records found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;
