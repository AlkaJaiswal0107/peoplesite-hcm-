import React, { useState, useMemo } from 'react';
import {
  Users,
  UserCheck,
  UserMinus,
  CheckSquare,
  Download,
  Search,
  ChevronRight,
  Loader2,
  AlertCircle,
  RefreshCw,
  BarChart3,
  MessageSquare,
  FileText,
  Sparkles,
  MapPin
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../../utils/cn';
import { useHR } from '../../context/HRContext';
import StatCard from '../../shared/components/ui/StatCard';
import PageHeader from '../../shared/components/ui/PageHeader';

const HRDashboard = () => {
  const {
    employees = [],
    onboarding = [],
    exits = [],
    pendingLeaves = [],
    tickets = [],
    refetch,
    showToast
  } = useHR();

  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const [isRetrying, setIsRetrying] = useState(false);
  const [fetchError, setFetchError] = useState(null);

  const handleRetry = async () => {
    setIsRetrying(true);
    setFetchError(null);
    try {
      if (refetch) {
        await refetch();
      }
      showToast('Dashboard data refreshed successfully', 'success');
    } catch (err) {
      setFetchError(err?.message || 'Failed to refresh data.');
      showToast('Failed to refresh dashboard data', 'error');
    } finally {
      setIsRetrying(false);
    }
  };

  const handleExportReport = () => {
    setIsExporting(true);
    showToast('Compiling workforce metrics...', 'info');
    setTimeout(() => {
      try {
        const headers = ['Employee Name', 'Email', 'Department', 'Location', 'Status'];
        const rows = employees.map((e) => [
          `"${(e.fullName || e.name || 'Employee').replace(/"/g, '""')}"`,
          `"${(e.email || 'N/A').replace(/"/g, '""')}"`,
          `"${(e.department?.name || e.department || 'General').replace(/"/g, '""')}"`,
          `"${(e.location || 'Unassigned').replace(/"/g, '""')}"`,
          `"${e.status || 'Active'}"`
        ]);
        const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement('a');
        link.setAttribute('href', encodedUri);
        link.setAttribute('download', `hr_workforce_${new Date().toISOString().split('T')[0]}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        showToast('HR Workforce Report exported successfully!', 'success');
      } catch {
        showToast('Error exporting HR report', 'error');
      } finally {
        setIsExporting(false);
      }
    }, 400);
  };

  const pendingApprovalsCount = useMemo(
    () => pendingLeaves.filter((l) => (l.status || '').toUpperCase() === 'PENDING').length,
    [pendingLeaves]
  );

  const stats = useMemo(
    () => [
      {
        label: 'Active Workforce',
        value: employees.length,
        trend: `${employees.length} active team members`,
        trendPct: `${employees.length}`,
        icon: Users,
        bg: 'bg-blue-50 dark:bg-blue-950/30',
        iconColor: 'text-blue-600 dark:text-blue-400',
        onClick: () => navigate('/hr/onboarding')
      },
      {
        label: 'Onboarding Cases',
        value: onboarding.length,
        trend: `${onboarding.filter((o) => o.status !== 'Completed').length} in progress`,
        trendPct: `${onboarding.length}`,
        icon: UserCheck,
        bg: 'bg-emerald-50 dark:bg-emerald-950/30',
        iconColor: 'text-emerald-600 dark:text-emerald-400',
        onClick: () => navigate('/hr/onboarding')
      },
      {
        label: 'Pending Approvals',
        value: pendingApprovalsCount,
        trend: `${pendingLeaves.length} total leave requests`,
        trendPct: `${pendingApprovalsCount}`,
        icon: CheckSquare,
        bg: 'bg-amber-50 dark:bg-amber-950/30',
        iconColor: 'text-amber-600 dark:text-amber-400',
        onClick: () => navigate('/hr/approvals')
      },
      {
        label: 'Exit Clearances',
        value: exits.length,
        trend: `${exits.filter((e) => e.status !== 'Completed').length} active exits`,
        trendPct: `${exits.length}`,
        icon: UserMinus,
        bg: 'bg-rose-50 dark:bg-rose-950/30',
        iconColor: 'text-rose-600 dark:text-rose-400',
        onClick: () => navigate('/hr/offboarding')
      }
    ],
    [employees.length, onboarding, pendingApprovalsCount, pendingLeaves.length, exits, navigate]
  );

  const filteredEmployees = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return employees
      .filter((e) => {
        if (!q) return true;
        const name = e.fullName || e.name || '';
        const dept = e.department?.name || e.department || '';
        const loc = e.location || '';
        return (
          name.toLowerCase().includes(q) ||
          (e.email || '').toLowerCase().includes(q) ||
          dept.toLowerCase().includes(q) ||
          loc.toLowerCase().includes(q)
        );
      })
      .slice(0, 8);
  }, [employees, searchTerm]);

  if (fetchError) {
    return (
      <div className="space-y-6 pb-12 animate-fade-in text-left">
        <div className="card p-8 sm:p-12 text-center rounded-2xl border border-rose-200 dark:border-rose-900/40 bg-white dark:bg-slate-900 flex flex-col items-center justify-center space-y-4 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 dark:bg-rose-950/50 flex items-center justify-center text-rose-600 dark:text-rose-400">
            <AlertCircle size={24} />
          </div>
          <div className="space-y-1 max-w-md">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Failed to Load Dashboard Data</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400">{fetchError}</p>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            disabled={isRetrying}
            className="h-11 px-5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-all active:scale-95 shadow-md shadow-primary-500/20 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw size={16} className={isRetrying ? 'animate-spin' : ''} />
            <span>{isRetrying ? 'Retrying...' : 'Try Again'}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 animate-fade-in text-left">
      <PageHeader
        title="HR Dashboard"
        description="Manage employee documentation, onboarding, approvals, and workforce operations"
        actions={
          <>
            <button
              type="button"
              onClick={handleExportReport}
              disabled={isExporting}
              className="h-11 px-4 sm:px-5 rounded-xl bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all shadow-sm cursor-pointer shrink-0"
            >
              {isExporting ? <Loader2 size={16} className="animate-spin text-slate-500" /> : <Download size={16} className="text-slate-500" />}
              <span>Export Report</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/hr/onboarding')}
              className="h-11 px-4 sm:px-5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs sm:text-sm font-bold inline-flex items-center justify-center gap-2 transition-all shadow-md shadow-primary-500/20 cursor-pointer shrink-0"
            >
              <UserCheck size={16} />
              <span>Onboarding</span>
            </button>
          </>
        }
      />

      {/* Stats Cards Section */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {stats.map((stat, idx) => (
          <StatCard
            key={idx}
            icon={stat.icon}
            label={stat.label}
            value={stat.value}
            sub={stat.trend}
            trendPct={stat.trendPct}
            color={stat.iconColor}
            bg={stat.bg}
            onClick={stat.onClick}
          />
        ))}
      </div>

      {/* Main Grid Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-start">
        {/* Left Column: Workforce Directory & Locations */}
        <div className="lg:col-span-8 space-y-5 sm:space-y-6 min-w-0">
          <div className="card p-0 rounded-2xl overflow-hidden shadow-sm border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 gap-3">
              <div>
                <h3 className="hcm-section-heading text-base sm:text-lg">Workforce Directory</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Active employees and assigned deployment locations
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="absolute left-3 top-2.5 text-slate-400 pointer-events-none" size={15} />
                <input
                  type="text"
                  placeholder="Search staff, department, location..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="hcm-table min-w-[580px]">
                <thead className="hcm-thead">
                  <tr className="hcm-tr">
                    <th className="hcm-th text-left">Employee</th>
                    <th className="hcm-th text-left">Department</th>
                    <th className="hcm-th text-left">Location</th>
                    <th className="hcm-th text-left">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {filteredEmployees.length > 0 ? (
                    filteredEmployees.map((emp, i) => {
                      const name = emp.fullName || emp.name || 'Employee';
                      const dept = emp.department?.name || emp.department || 'General';
                      const loc = emp.location || emp.employeeProfile?.location || 'Unassigned';
                      const initials = name
                        .split(' ')
                        .map((p) => p[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase();
                      return (
                        <tr key={emp.id || i} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="hcm-td">
                            <div className="flex items-center gap-3">
                              <div className="w-9 h-9 rounded-xl bg-primary-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                                {initials}
                              </div>
                              <div className="min-w-0">
                                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{name}</p>
                                <p className="text-[11px] text-slate-400 truncate">{emp.designation || emp.email || ''}</p>
                              </div>
                            </div>
                          </td>
                          <td className="hcm-td text-xs font-semibold text-slate-700 dark:text-slate-300">{dept}</td>
                          <td className="hcm-td">
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-primary-600 dark:text-primary-400">
                              <MapPin size={12} />
                              {loc}
                            </span>
                          </td>
                          <td className="hcm-td">
                            <span className="hcm-badge hcm-badge-active">{emp.status || 'Active'}</span>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan="4" className="py-10 text-center text-xs text-slate-400">
                        No matching employees found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column: Quick Actions & HR Operations Summary */}
        <div className="lg:col-span-4 space-y-5 sm:space-y-6 min-w-0">
          <div className="card p-5 sm:p-6 rounded-2xl bg-slate-900 dark:bg-slate-950 text-white border border-slate-800 shadow-md relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Sparkles size={100} />
            </div>
            <h3 className="text-xs font-bold text-primary-300 mb-4 uppercase tracking-wider">Quick Actions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => navigate('/hr/onboarding')}
                className="h-11 px-3.5 rounded-xl bg-primary-600 hover:bg-primary-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserCheck size={15} />
                <span>Onboarding</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/hr/approvals')}
                className="h-11 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckSquare size={15} />
                <span>Approvals</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/hr/offboarding')}
                className="h-11 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <UserMinus size={15} />
                <span>Offboarding</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/hr/messages')}
                className="h-11 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 text-xs font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <MessageSquare size={15} />
                <span>Messages</span>
              </button>
            </div>
          </div>

          <div className="card p-5 sm:p-6 rounded-2xl shadow-sm border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex items-center justify-between mb-4">
              <h3 className="hcm-section-heading text-base sm:text-lg">Operations Summary</h3>
              <div className="p-1.5 bg-indigo-50 dark:bg-indigo-950/40 rounded-lg text-indigo-600 dark:text-indigo-400">
                <BarChart3 size={16} />
              </div>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                <span className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2">
                  <FileText size={14} className="text-primary-600" /> Open Help Tickets
                </span>
                <span className="font-black text-slate-900 dark:text-white">{tickets.length}</span>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                <span className="font-semibold text-slate-600 dark:text-slate-300 flex items-center gap-2">
                  <CheckSquare size={14} className="text-amber-500" /> Pending Leave Requests
                </span>
                <span className="font-black text-slate-900 dark:text-white">{pendingApprovalsCount}</span>
              </div>
            </div>
            <div
              onClick={() => navigate('/hr/reports')}
              className="mt-5 pt-3.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between cursor-pointer group"
            >
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider group-hover:text-slate-600">
                View HR Reports
              </p>
              <ChevronRight size={14} className="text-slate-400 group-hover:translate-x-0.5 transition-all" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HRDashboard;
