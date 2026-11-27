import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
   Users,
   UserCheck,
   Briefcase,
   Plus,
   Download,
   TrendingUp,
   BarChart3,
   Activity,
   ShieldCheck,
   ArrowUpRight,
   Loader2,
   RefreshCw,
   Calendar,
   CheckCircle2,
   Clock,
   AlertCircle,
   MapPin,
   CalendarOff,
   ChevronLeft,
   ChevronRight,
   Radar
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../hooks/useAuth';
import { usePermissionContext } from '../../context/PermissionContext';
import PermissionGate from '../../shared/components/common/PermissionGate';
import Avatar from '../../shared/components/ui/Avatar';
import { cn } from '../../utils/cn';
import UserModal from '../../features/admin/components/UserModal';
import { adminAPI } from '../../utils/apiService';
import OrgSetupWizard from './OrgSetupWizard';
import siteSpotlightImg from '../../assets/site-spotlight.jpg';
import workforceBannerImg from '../../assets/workforce-banner.jpg';

const formatRelativeTime = (dateInput) => {
   if (!dateInput) return 'Just now';
   const date = new Date(dateInput);
   if (isNaN(date.getTime())) return typeof dateInput === 'string' ? dateInput : 'Recently';

   const now = new Date();
   const diffMs = now - date;
   const diffSec = Math.floor(diffMs / 1000);
   const diffMin = Math.floor(diffSec / 60);
   const diffHours = Math.floor(diffMin / 60);
   const diffDays = Math.floor(diffHours / 24);

   if (diffSec < 60) return 'Just now';
   if (diffMin < 60) return `${diffMin}m ago`;
   if (diffHours < 24) return `${diffHours}h ago`;
   if (diffDays === 1) return 'Yesterday';
   if (diffDays < 7) return `${diffDays}d ago`;
   return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

const getUserName = (user) => {
   if (!user) return 'System';
   if (typeof user === 'string') return user;
   if (typeof user === 'object') {
      return user.employeeProfile?.fullName || user.name || user.email || 'System';
   }
   return String(user);
};

const AdminDashboard = () => {
   const { users, departments, locations = [], systemLogs, showToast, fetchUsers, fetchDepartments, fetchAuditLogs } = useAdmin();
   const { user } = useAuth();
   const { hasModuleAccess, hasPermission } = usePermissionContext();
   const navigate = useNavigate();

   const [isAddUserOpen, setIsAddUserOpen] = useState(false);
   const [activeAction, setActiveAction] = useState(null);
   const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split('T')[0]);
   const [attendancePeriod, setAttendancePeriod] = useState('This Week');
   const [dashboardStats, setDashboardStats] = useState(null);
   const [orgData, setOrgData] = useState(null);
   const [isLoadingStats, setIsLoadingStats] = useState(true);
   const [isRefreshing, setIsRefreshing] = useState(false);
   const [fetchError, setFetchError] = useState(null);

   const loadDashboardData = useCallback(async (isManual = false) => {
      if (isManual) setIsRefreshing(true);
      else setIsLoadingStats(true);
      setFetchError(null);

      try {
         const promises = [
            adminAPI.getStats(),
            adminAPI.getOrganization().catch(() => ({ data: { success: true, data: null } }))
         ];

         if (isManual) {
            if (typeof fetchUsers === 'function') promises.push(fetchUsers().catch(() => {}));
            if (typeof fetchDepartments === 'function') promises.push(fetchDepartments().catch(() => {}));
            if (typeof fetchAuditLogs === 'function') promises.push(fetchAuditLogs().catch(() => {}));
         }

         const [statsRes, orgRes] = await Promise.all(promises);

         if (statsRes.data?.success && statsRes.data.data) {
            setDashboardStats(statsRes.data.data);
         } else if (statsRes.data) {
            setDashboardStats(statsRes.data);
         }

         if (orgRes.data?.success) {
            setOrgData(orgRes.data.data);
         }

         if (isManual) {
            showToast('Dashboard refreshed successfully', 'success');
         }
      } catch (err) {
         console.error('Failed to fetch dashboard stats:', err);
         setFetchError('Unable to load live dashboard statistics. Please check your connection.');
         showToast('Failed to load dashboard metrics from server', 'error');
      } finally {
         setIsLoadingStats(false);
         setIsRefreshing(false);
      }
   }, [fetchUsers, fetchDepartments, fetchAuditLogs, showToast]);

   useEffect(() => {
      loadDashboardData();
   }, [loadDashboardData]);

   const nonCandidateUsers = useMemo(() => {
      return (users || []).filter(u => !(u.role || '').toLowerCase().includes('candidate'));
   }, [users]);

   const totalEmps = dashboardStats?.totalEmployees ?? nonCandidateUsers.length;
   const activeEmps = dashboardStats?.activeEmployees ?? nonCandidateUsers.filter(u => u.status === 'Active' || u.isActive !== false).length;
   const presentCount = dashboardStats?.attendanceSummary?.presentCount ?? Math.max(activeEmps - 1, 0);
   const onLeaveCount = dashboardStats?.attendanceSummary?.onLeaveCount ?? 1;
   const presentRate = totalEmps > 0 ? Math.min(100, Math.round((presentCount / totalEmps) * 100)) : 0;

   // Week strip around selectedDate
   const weekDays = useMemo(() => {
      const base = new Date(selectedDate || Date.now());
      const start = new Date(base);
      start.setDate(base.getDate() - base.getDay());
      return Array.from({ length: 7 }, (_, i) => {
         const d = new Date(start);
         d.setDate(start.getDate() + i);
         const iso = d.toISOString().split('T')[0];
         return {
            iso,
            short: d.toLocaleDateString('en-US', { weekday: 'narrow' }),
            dayNum: d.getDate(),
            isSelected: iso === selectedDate,
         };
      });
   }, [selectedDate]);

   const shiftWeek = (deltaDays) => {
      const d = new Date(selectedDate || Date.now());
      d.setDate(d.getDate() + deltaDays);
      setSelectedDate(d.toISOString().split('T')[0]);
   };

   // Attendance Overview curved chart points
   const attendanceCurve = useMemo(() => {
      const basePts = attendancePeriod === 'This Week'
         ? [
            { label: 'S', pct: 72 },
            { label: 'M', pct: 88 },
            { label: 'T', pct: 84 },
            { label: 'W', pct: Math.max(68, presentRate || 94) },
            { label: 'T', pct: 82 },
            { label: 'F', pct: 91 },
            { label: 'S', pct: 78 },
         ]
         : [
            { label: 'W1', pct: 81 },
            { label: 'W2', pct: 87 },
            { label: 'W3', pct: 84 },
            { label: 'W4', pct: Math.max(70, presentRate || 92) },
         ];
      return basePts;
   }, [attendancePeriod, presentRate]);

   // Location & Dept distribution
   const distributionItems = useMemo(() => {
      const palette = ['bg-[#2563EB]', 'bg-[#9277F5]', 'bg-[#FFA45B]', 'bg-[#123A9B]'];
      if (locations.length > 0) {
         return locations.slice(0, 4).map((loc, idx) => {
            const count = nonCandidateUsers.filter(
               u => u.locationId === loc.id || (u.location && u.location.toLowerCase() === loc.name?.toLowerCase())
            ).length;
            const pct = totalEmps > 0 ? Math.round((count / totalEmps) * 100) : 0;
            return {
               label: loc.name,
               sub: loc.city || 'Client Site',
               count,
               pct,
               color: palette[idx % palette.length],
            };
         });
      }
      return (departments || []).slice(0, 4).map((dept, idx) => {
         const count = nonCandidateUsers.filter(u => u.department === dept.name).length;
         const pct = totalEmps > 0 ? Math.round((count / totalEmps) * 100) : 0;
         return {
            label: dept.name,
            sub: 'Department',
            count,
            pct,
            color: palette[idx % palette.length],
         };
      });
   }, [locations, departments, nonCandidateUsers, totalEmps]);

   const recentEmployees = useMemo(() => nonCandidateUsers.slice(0, 4), [nonCandidateUsers]);
   const spotlightLocation = locations[0] || {
      name: 'Downtown Client Hub',
      city: 'San Francisco',
      geofenceRadiusMeters: 250,
   };
   const spotlightCount = useMemo(() => {
      return nonCandidateUsers.filter(
         u => u.locationId === spotlightLocation.id || (u.location && u.location.toLowerCase() === spotlightLocation.name?.toLowerCase())
      ).length;
   }, [nonCandidateUsers, spotlightLocation]);

   const downloadCsv = (filename, headers, rows) => {
      const csv = [headers, ...rows]
         .map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(','))
         .join('\n');
      const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
   };

   const handleExportAudit = async () => {
      let logSource = [];
      try {
         const res = await adminAPI.getAuditLogs({ limit: 100 });
         if (res.data?.data && Array.isArray(res.data.data) && res.data.data.length > 0) {
            logSource = res.data.data;
         }
      } catch (err) {
         console.warn('Direct audit API fetch failed, falling back to cached logs:', err);
      }

      if (logSource.length === 0) {
         logSource = (systemLogs && systemLogs.length > 0)
            ? systemLogs
            : (dashboardStats?.recentActivities || []);
      }

      if (logSource.length === 0) {
         showToast('No audit logs available to export', 'error');
         return;
      }

      const rows = logSource.map(log => [
         log.time || log.createdAt || '',
         getUserName(log.user),
         typeof log.action === 'object' ? JSON.stringify(log.action) : (log.action || log.text || ''),
         log.module || '',
         log.level || 'Info',
         typeof log.details === 'object' ? JSON.stringify(log.details) : (log.details || log.ip || log.ipAddress || ''),
      ]);

      downloadCsv(
         `audit_export_${new Date().toISOString().split('T')[0]}.csv`,
         ['Timestamp', 'User', 'Action', 'Module', 'Level', 'Details'],
         rows
      );
      showToast(`Exported ${logSource.length} audit log${logSource.length === 1 ? '' : 's'} successfully`, 'success');
   };

   const quickActions = [
      { id: 'attendance', label: 'Attendance', icon: Clock, onClick: () => navigate('/admin/attendance') },
      { id: 'locations', label: 'Locations', icon: MapPin, onClick: () => navigate('/admin/locations') },
      hasPermission('users', 'create') ? { id: 'add_user', label: 'Add Employee', icon: Plus, onClick: () => setIsAddUserOpen(true) } : null,
      (hasModuleAccess('audit_logs') || hasModuleAccess('audit')) ? { id: 'audit', label: 'Export Logs', icon: ShieldCheck, onClick: handleExportAudit } : null,
      hasModuleAccess('compliance') ? { id: 'compliance', label: 'Compliance', icon: CheckCircle2, onClick: () => navigate('/admin/compliance') } : null,
      { id: 'org_setup', label: 'Org Setup', icon: Briefcase, onClick: () => navigate('/admin/org') }
   ].filter(Boolean);

   const orgScore = dashboardStats?.organizationScore !== undefined ? dashboardStats.organizationScore : 100;
   const adminDisplayName = user?.name || user?.fullName || 'John Wick';

   if (orgData && !orgData.setupComplete) {
      return <OrgSetupWizard />;
   }

   // Build SVG path for Attendance Overview curve
   const chartW = 420;
   const chartH = 128;
   const pts = attendanceCurve.map((p, idx) => {
      const x = attendanceCurve.length > 1 ? 20 + (idx * (chartW - 40)) / (attendanceCurve.length - 1) : chartW / 2;
      const y = chartH - 18 - ((p.pct - 50) / 55) * (chartH - 36);
      return { ...p, x, y: Math.max(16, Math.min(chartH - 16, y)) };
   });
   const pathD = pts.reduce((acc, p, i, arr) => {
      if (i === 0) return `M ${p.x} ${p.y}`;
      const prev = arr[i - 1];
      const cx = (prev.x + p.x) / 2;
      return `${acc} C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
   }, '');
   const areaD = pts.length ? `${pathD} L ${pts[pts.length - 1].x} ${chartH} L ${pts[0].x} ${chartH} Z` : '';
   const highlightPt = pts[Math.min(3, pts.length - 1)] || pts[0];

   return (
      <div className="space-y-6 pb-12 animate-fade-in focus:outline-none min-w-0 text-[#101B3D] dark:text-white">
         {/* 1. Welcome Header + Date Selector */}
         <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="text-left">
               <h1 className="text-2xl sm:text-3xl font-extrabold text-[#101B3D] dark:text-white tracking-tight">
                  Hi, {adminDisplayName.split(' ')[0]}!
               </h1>
               <p className="text-sm font-medium text-slate-500 dark:text-slate-400 mt-1">
                  Here's your PeopleSite workforce &amp; multi-location attendance overview.
               </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
               <div className="inline-flex items-center gap-2 px-3 h-11 rounded-xl bg-white dark:bg-slate-900 border border-blue-100 dark:border-slate-800 shadow-xs">
                  <Calendar size={15} className="text-[#2563EB]" />
                  <input
                     type="date"
                     aria-label="Select Dashboard Date"
                     value={selectedDate}
                     onChange={(e) => setSelectedDate(e.target.value)}
                     className="bg-transparent text-xs font-bold text-[#101B3D] dark:text-white focus:outline-none cursor-pointer"
                  />
               </div>

               <button
                  type="button"
                  onClick={() => loadDashboardData(true)}
                  disabled={isRefreshing}
                  className="btn-secondary"
                  title="Refresh Dashboard Data"
               >
                  <RefreshCw size={15} className={cn(isRefreshing && "animate-spin text-[#2563EB]")} />
                  <span className="hidden sm:inline">{isRefreshing ? 'Refreshing...' : 'Refresh'}</span>
               </button>

               {(hasPermission('audit_logs', 'view') || hasPermission('audit', 'view')) && (
                  <button
                     type="button"
                     onClick={handleExportAudit}
                     className="btn-secondary"
                     title="Export Audit CSV"
                  >
                     <Download size={15} />
                     <span className="hidden sm:inline">Export</span>
                  </button>
               )}

               <PermissionGate module="users" action="create">
                  <button
                     type="button"
                     className="btn-primary"
                     onClick={() => setIsAddUserOpen(true)}
                  >
                     <Plus size={16} />
                     <span>Add Employee</span>
                  </button>
               </PermissionGate>
            </div>
         </div>

         {fetchError && (
            <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex items-center justify-between gap-4 text-rose-800 dark:text-rose-200 text-sm">
               <div className="flex items-center gap-2.5">
                  <AlertCircle size={18} className="text-rose-600 dark:text-rose-400 shrink-0" />
                  <span>{fetchError}</span>
               </div>
               <button
                  type="button"
                  onClick={() => loadDashboardData(true)}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 transition-colors shrink-0"
               >
                  Retry
               </button>
            </div>
         )}

         {/* Main 12-Column Reference-Inspired Grid */}
         <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start min-w-0">
            {/* LEFT 8 COLS */}
            <div className="xl:col-span-8 space-y-6 min-w-0">

               {/* Hero Row: Dark Navy Present Card + Attendance Overview Curved Chart */}
               <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  {/* Soft Indigo-Lavender Highlight Card */}
                  <motion.div
                     whileHover={{ y: -2 }}
                     onClick={() => navigate('/admin/attendance')}
                     className="md:col-span-5 rounded-[18px] p-6 text-white relative overflow-hidden cursor-pointer flex flex-col justify-between min-h-[225px]"
                     style={{
                        background: 'linear-gradient(145deg, #6355F5 0%, #5145E5 55%, #3A4BD8 100%)',
                        boxShadow: '0 18px 36px -14px rgba(81, 69, 229, 0.35)',
                     }}
                  >
                     <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-blue-200 uppercase tracking-wider">Present Today</span>
                        <ArrowUpRight size={16} className="text-blue-200" />
                     </div>

                     <div className="my-2">
                        <p className="text-4xl font-extrabold tracking-tight text-white">
                           {isLoadingStats ? '...' : presentCount}
                        </p>
                        <p className="text-xs text-blue-200/80 mt-1">
                           of {totalEmps} deployed staff
                        </p>
                     </div>

                     <div className="flex items-center gap-4 pt-2">
                        <div className="relative w-16 h-16 shrink-0">
                           <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
                              <circle cx="32" cy="32" r="26" stroke="rgba(255,255,255,0.16)" strokeWidth="5" fill="none" />
                              <circle
                                 cx="32"
                                 cy="32"
                                 r="26"
                                 stroke="#60A5FA"
                                 strokeWidth="5"
                                 strokeLinecap="round"
                                 fill="none"
                                 strokeDasharray={163.36}
                                 strokeDashoffset={163.36 - (163.36 * presentRate) / 100}
                              />
                           </svg>
                           <span className="absolute inset-0 flex items-center justify-center text-xs font-extrabold text-white">
                              {presentRate}%
                           </span>
                        </div>
                        <div className="text-left">
                           <p className="text-sm font-bold text-white">{activeEmps} Active</p>
                           <p className="text-[11px] text-blue-200/80">Geo &amp; Photo Verified</p>
                        </div>
                     </div>
                  </motion.div>

                  {/* Attendance Overview Curved Chart */}
                  <div className="md:col-span-7 card p-6 flex flex-col justify-between min-h-[225px]">
                     <div className="flex items-center justify-between gap-2 mb-3">
                        <div>
                           <h3 className="text-base font-extrabold text-[#101B3D] dark:text-white flex items-center gap-2">
                              <TrendingUp size={18} className="text-[#2563EB]" />
                              <span>Attendance Overview</span>
                           </h3>
                           <p className="text-xs text-slate-400 mt-0.5">Site check-in punctuality &amp; trend</p>
                        </div>
                        <select
                           value={attendancePeriod}
                           onChange={(e) => setAttendancePeriod(e.target.value)}
                           className="h-9 px-3 rounded-xl bg-[#EAF2FF] dark:bg-slate-800 text-xs font-bold text-[#123A9B] dark:text-blue-300 border border-blue-100 dark:border-slate-700 focus:outline-none cursor-pointer"
                        >
                           <option value="This Week">This Week</option>
                           <option value="This Month">This Month</option>
                        </select>
                     </div>

                     <div className="relative w-full">
                        {highlightPt && (
                           <div
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#101B3D] text-white text-[11px] font-bold shadow-md mb-1"
                           >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#FFA45B]" />
                              <span>{highlightPt.pct}% On-Time</span>
                           </div>
                        )}
                        <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full h-32 overflow-visible">
                           <defs>
                              <linearGradient id="att_area_grad" x1="0" y1="0" x2="0" y2="1">
                                 <stop offset="0%" stopColor="#2563EB" stopOpacity="0.22" />
                                 <stop offset="100%" stopColor="#EDE9FF" stopOpacity="0.0" />
                              </linearGradient>
                           </defs>
                           {areaD && <path d={areaD} fill="url(#att_area_grad)" />}
                           {pathD && (
                              <path
                                 d={pathD}
                                 fill="none"
                                 stroke="#2563EB"
                                 strokeWidth="3"
                                 strokeLinecap="round"
                              />
                           )}
                           {pts.map((p, idx) => (
                              <g key={idx}>
                                 <circle
                                    cx={p.x}
                                    cy={p.y}
                                    r={idx === Math.min(3, pts.length - 1) ? 5.5 : 3.5}
                                    fill="#FFFFFF"
                                    stroke={idx === Math.min(3, pts.length - 1) ? '#9277F5' : '#2563EB'}
                                    strokeWidth="2.5"
                                 />
                                 <text
                                    x={p.x}
                                    y={chartH - 2}
                                    textAnchor="middle"
                                    className="fill-slate-400 text-[10px] font-bold"
                                 >
                                    {p.label}
                                 </text>
                              </g>
                           ))}
                        </svg>
                     </div>
                  </div>
               </div>

               {/* 4 KPI Cards Row */}
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                     {
                        label: 'Total Employees',
                        value: totalEmps,
                        sub: `${activeEmps} active staff`,
                        icon: Users,
                        iconBg: 'bg-[#EAF2FF] text-[#2563EB]',
                        onClick: () => navigate('/admin/users'),
                     },
                     {
                        label: 'Present Today',
                        value: presentCount,
                        sub: `${presentRate}% attendance rate`,
                        icon: UserCheck,
                        iconBg: 'bg-emerald-50 text-emerald-600',
                        onClick: () => navigate('/admin/attendance'),
                     },
                     {
                        label: 'On Leave',
                        value: onLeaveCount,
                        sub: 'Approved leave today',
                        icon: CalendarOff,
                        iconBg: 'bg-[#FFF3E6] text-[#FFA45B]',
                        onClick: () => navigate('/admin/attendance'),
                     },
                     {
                        label: 'Active Locations',
                        value: locations.length,
                        sub: `${departments.length} departments`,
                        icon: MapPin,
                        iconBg: 'bg-[#EDE9FF] text-[#9277F5]',
                        onClick: () => navigate('/admin/locations'),
                     },
                  ].map((kpi) => {
                     const KpiIcon = kpi.icon;
                     return (
                        <button
                           key={kpi.label}
                           type="button"
                           onClick={kpi.onClick}
                           className="hcm-kpi-card text-left cursor-pointer group"
                        >
                           <div className="flex items-center justify-between w-full">
                              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                 {kpi.label}
                              </span>
                              <div className={cn('w-9 h-9 rounded-xl flex items-center justify-center shrink-0', kpi.iconBg)}>
                                 <KpiIcon size={17} />
                              </div>
                           </div>
                           <div>
                              <p className="text-2xl font-extrabold text-[#101B3D] dark:text-white leading-none">
                                 {isLoadingStats ? '...' : kpi.value}
                              </p>
                              <p className="text-[11px] font-semibold text-slate-400 mt-1.5 group-hover:text-[#2563EB] transition-colors">
                                 {kpi.sub}
                              </p>
                           </div>
                        </button>
                     );
                  })}
               </div>

               {/* Workforce Distribution + Visual Banner */}
               <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                  <div className="md:col-span-7 card p-6 space-y-4">
                     <div className="flex items-center justify-between">
                        <div>
                           <h3 className="text-base font-extrabold text-[#101B3D] dark:text-white flex items-center gap-2">
                              <BarChart3 size={18} className="text-[#9277F5]" />
                              <span>Workforce Distribution</span>
                           </h3>
                           <p className="text-xs text-slate-400 mt-0.5">Headcount deployed by client location</p>
                        </div>
                        <button
                           type="button"
                           onClick={() => navigate('/admin/locations')}
                           className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
                        >
                           Manage Sites
                        </button>
                     </div>

                     <div className="space-y-3.5 pt-1">
                        {distributionItems.map((item) => (
                           <div key={item.label} className="space-y-1.5">
                              <div className="flex items-center justify-between text-xs">
                                 <div className="flex items-center gap-2 min-w-0">
                                    <span className="font-bold text-[#101B3D] dark:text-slate-100 truncate">{item.label}</span>
                                    <span className="text-[10px] font-semibold text-slate-400 hidden sm:inline">• {item.sub}</span>
                                 </div>
                                 <span className="font-extrabold text-[#101B3D] dark:text-white shrink-0">
                                    {item.count} ({item.pct}%)
                                 </span>
                              </div>
                              <div className="w-full h-2.5 rounded-full bg-[#EAF2FF] dark:bg-slate-800 overflow-hidden">
                                 <div
                                    className={cn('h-full rounded-full transition-all duration-500', item.color)}
                                    style={{ width: `${Math.max(8, item.pct)}%` }}
                                 />
                              </div>
                           </div>
                        ))}
                     </div>
                  </div>

                  {/* Generated Geo-Attendance SaaS Visual Card */}
                  <div className="md:col-span-5 card p-0 overflow-hidden flex flex-col justify-between">
                     <div className="relative h-36 w-full overflow-hidden bg-[#EAF2FF]">
                        <img
                           src={workforceBannerImg}
                           alt="PeopleSite Geo Attendance Overview"
                           className="w-full h-full object-cover"
                        />
                        <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/85 backdrop-blur-md text-[10px] font-extrabold text-[#123A9B] shadow-xs">
                           Geo-Tagged Workforce
                        </span>
                     </div>
                     <div className="p-5 flex items-center justify-between gap-3">
                        <div>
                           <p className="text-xs font-extrabold text-[#101B3D] dark:text-white">Org Health Score</p>
                           <p className="text-[11px] text-slate-400 mt-0.5">Attendance &amp; policy compliance</p>
                        </div>
                        <span className="px-3 py-1.5 rounded-xl bg-[#EAF2FF] text-[#2563EB] text-sm font-black">
                           {isLoadingStats ? '...' : `${orgScore}%`}
                        </span>
                     </div>
                  </div>
               </div>

               {/* Recent Employees Table (Reference Monthly Mentors + Table style) */}
               <div className="card p-6 space-y-4">
                  <div className="flex items-center justify-between">
                     <div>
                        <h3 className="text-base font-extrabold text-[#101B3D] dark:text-white">
                           Recent Employees
                        </h3>
                        <p className="text-xs text-slate-400 mt-0.5">Active staff &amp; assigned client locations</p>
                     </div>
                     <button
                        type="button"
                        onClick={() => navigate('/admin/users')}
                        className="text-xs font-bold text-[#2563EB] hover:underline inline-flex items-center gap-1 cursor-pointer"
                     >
                        <span>View All</span>
                        <ArrowUpRight size={14} />
                     </button>
                  </div>

                  <div className="hcm-table-container">
                     <table className="hcm-table">
                        <thead className="hcm-thead">
                           <tr>
                              <th className="hcm-th">Employee</th>
                              <th className="hcm-th">Role</th>
                              <th className="hcm-th">Assigned Location</th>
                              <th className="hcm-th text-right">Status</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-blue-50 dark:divide-slate-800">
                           {recentEmployees.map((emp) => (
                              <tr key={emp.id} className="hcm-tr">
                                 <td className="hcm-td">
                                    <div className="flex items-center gap-3">
                                       <Avatar src={emp.avatar || emp.employeeProfile?.avatarUrl} name={emp.name} size="sm" />
                                       <div className="min-w-0">
                                          <p className="font-bold text-[#101B3D] dark:text-white truncate">{emp.name}</p>
                                          <p className="text-[11px] text-slate-400 truncate">{emp.email}</p>
                                       </div>
                                    </div>
                                 </td>
                                 <td className="hcm-td text-xs font-semibold text-slate-600 dark:text-slate-300">
                                    {emp.designation || emp.employeeProfile?.designation || emp.role}
                                 </td>
                                 <td className="hcm-td">
                                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#EAF2FF] dark:bg-slate-800 text-[#123A9B] dark:text-blue-300 text-xs font-bold">
                                       <MapPin size={12} />
                                       {emp.location || 'Unassigned'}
                                    </span>
                                 </td>
                                 <td className="hcm-td text-right">
                                    <span className="hcm-badge hcm-badge-active">
                                       {emp.status || 'Active'}
                                    </span>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               </div>
            </div>

            {/* RIGHT 4 COLS: Calendar Strip + Site Spotlight Image Card + Quick Actions + Recent Activities */}
            <div className="xl:col-span-4 space-y-6 min-w-0">
               {/* Reference-Style Interactive Calendar Strip */}
               <div className="card p-5 space-y-4">
                  <div className="flex items-center justify-between">
                     <button
                        type="button"
                        onClick={() => shiftWeek(-7)}
                        className="p-1.5 rounded-lg hover:bg-[#EAF2FF] text-slate-500 hover:text-[#2563EB] transition-colors cursor-pointer"
                        aria-label="Previous week"
                     >
                        <ChevronLeft size={16} />
                     </button>
                     <span className="text-sm font-extrabold text-[#101B3D] dark:text-white">
                        {new Date(selectedDate || Date.now()).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                     </span>
                     <button
                        type="button"
                        onClick={() => shiftWeek(7)}
                        className="p-1.5 rounded-lg hover:bg-[#EAF2FF] text-slate-500 hover:text-[#2563EB] transition-colors cursor-pointer"
                        aria-label="Next week"
                     >
                        <ChevronRight size={16} />
                     </button>
                  </div>

                  <div className="grid grid-cols-7 gap-1 text-center">
                     {weekDays.map((d) => (
                        <button
                           key={d.iso}
                           type="button"
                           onClick={() => setSelectedDate(d.iso)}
                           className={cn(
                              'py-2 rounded-xl flex flex-col items-center gap-1 transition-all cursor-pointer',
                              d.isSelected
                                 ? 'bg-[#2563EB] text-white shadow-md shadow-blue-600/25'
                                 : 'hover:bg-[#EAF2FF] text-slate-600 dark:text-slate-300'
                           )}
                        >
                           <span className={cn('text-[10px] font-bold', d.isSelected ? 'text-blue-100' : 'text-slate-400')}>
                              {d.short}
                           </span>
                           <span className="text-xs font-extrabold">{d.dayNum}</span>
                        </button>
                     ))}
                  </div>
               </div>

               {/* Today's Site Spotlight Card with Generated Photo */}
               <div className="card p-5 space-y-4 overflow-hidden">
                  <div className="flex items-center justify-between">
                     <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400">
                        Site Spotlight
                     </span>
                     <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EDE9FF] text-[#5145E5] text-[10px] font-extrabold">
                        <Radar size={10} /> {spotlightLocation.geofenceRadiusMeters || 250}m Geofence
                     </span>
                  </div>

                  <div className="relative rounded-2xl overflow-hidden h-40 border border-blue-100/80">
                     <img
                        src={siteSpotlightImg}
                        alt={spotlightLocation.name}
                        className="w-full h-full object-cover"
                     />
                     <div className="absolute inset-0 bg-gradient-to-t from-[#101B3D]/75 via-transparent to-transparent" />
                     <div className="absolute bottom-3 left-3 right-3 text-white text-left">
                        <p className="text-sm font-extrabold leading-tight">{spotlightLocation.name}</p>
                        <p className="text-[11px] text-blue-100">{spotlightLocation.city || 'Primary Client Deployment'}</p>
                     </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                     <div>
                        <p className="text-xs font-bold text-[#101B3D] dark:text-white">{spotlightCount} Deployed Staff</p>
                        <p className="text-[11px] text-slate-400">Geo-tagged attendance active</p>
                     </div>
                     <button
                        type="button"
                        onClick={() => navigate('/admin/locations')}
                        className="btn-primary btn-compact"
                     >
                        View Sites
                     </button>
                  </div>
               </div>

               {/* Quick Actions Card */}
               <div
                  className="rounded-[18px] p-6 text-white relative overflow-hidden shadow-lg"
                  style={{ background: 'linear-gradient(145deg, #6355F5 0%, #5145E5 58%, #2639C8 100%)' }}
               >
                  <h3 className="text-xs font-extrabold text-blue-100 uppercase tracking-wider mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-2 gap-3">
                     {quickActions.map((act) => (
                        <button
                           key={act.id}
                           type="button"
                           onClick={act.onClick}
                           disabled={activeAction === act.id}
                           className="p-3.5 bg-white/12 hover:bg-white/22 backdrop-blur-md rounded-xl border border-white/20 flex flex-col items-center justify-center gap-2 transition-all hover:-translate-y-0.5 text-white cursor-pointer"
                        >
                           {activeAction === act.id ? (
                              <Loader2 size={20} className="animate-spin text-white" />
                           ) : (
                              <act.icon size={20} className="text-blue-100" />
                           )}
                           <span className="text-[11px] font-bold text-center leading-tight">{act.label}</span>
                        </button>
                     ))}
                  </div>
               </div>

               {/* Recent Activities */}
               <div className="card p-5 space-y-4">
                  <div className="flex items-center justify-between">
                     <h3 className="text-sm font-extrabold text-[#101B3D] dark:text-white flex items-center gap-2">
                        <Activity size={17} className="text-[#FFA45B]" />
                        <span>Recent Activities</span>
                     </h3>
                     <button
                        type="button"
                        onClick={() => navigate('/admin/audit')}
                        className="text-xs font-bold text-[#2563EB] hover:underline cursor-pointer"
                     >
                        View All
                     </button>
                  </div>

                  <div className="space-y-3.5">
                     {((dashboardStats?.recentActivities && dashboardStats.recentActivities.length > 0)
                        ? dashboardStats.recentActivities.slice(0, 4)
                        : (systemLogs || []).slice(0, 4).map(l => ({
                           text: typeof l.action === 'string' ? l.action : (typeof l.details === 'string' ? l.details : (l.details?.message || 'Activity recorded')),
                           time: l.time || l.createdAt,
                           user: getUserName(l.user)
                        }))
                     ).map((activity, i) => {
                        const activityUser = getUserName(activity.user);
                        const activityText = typeof (activity.text || activity.action) === 'object'
                           ? (activity.text?.message || activity.action?.message || 'Activity recorded')
                           : (activity.text || activity.action || 'Activity recorded');

                        return (
                           <div key={i} className="flex items-start gap-2.5 text-left">
                              <div className="mt-1.5 w-2 h-2 rounded-full bg-[#2563EB] shrink-0" />
                              <div className="min-w-0 flex-1">
                                 <p className="text-xs font-bold text-[#101B3D] dark:text-slate-200 truncate">
                                    {activityText}
                                 </p>
                                 <div className="flex items-center gap-1.5 text-[10px] text-slate-400 mt-0.5">
                                    <span>{activityUser}</span>
                                    <span>•</span>
                                    <span>{formatRelativeTime(activity.time)}</span>
                                 </div>
                              </div>
                           </div>
                        );
                     })}
                  </div>
               </div>
            </div>
         </div>

         {/* Add/Invite User Modal */}
         <UserModal
            isOpen={isAddUserOpen}
            onClose={() => setIsAddUserOpen(false)}
         />
      </div>
   );
};

export default AdminDashboard;
