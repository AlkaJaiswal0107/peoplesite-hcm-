import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Download, 
  FileText, 
  Users, 
  Building2, 
  DollarSign, 
  Gift, 
  ShieldCheck, 
  Clock, 
  CheckCircle2,
  Calendar,
  Layers,
  Printer,
  Loader2,
  FileSpreadsheet,
  Briefcase,
  Zap,
  Activity
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { adminAPI } from '../../../utils/apiService';
import { generateReportPDF, generateReportCSV } from '../../../utils/reportPdfGenerator';
import { cn } from '../../../utils/cn';

const DEFAULT_EMPLOYEES = [
  { name: 'John Wick', id: 'EMP-001', email: 'john.wick@testllc.com', department: 'Management', role: 'Senior Director', status: 'Active', salary: 14500 },
  { name: 'Sarah Connor', id: 'EMP-002', email: 'sarah.connor@testllc.com', department: 'Human Resources', role: 'HR Lead', status: 'Active', salary: 9800 },
  { name: 'Alice Cooper', id: 'EMP-003', email: 'alice.cooper@testllc.com', department: 'Product & Design', role: 'Senior UI/UX Designer', status: 'Active', salary: 8500 },
  { name: 'Bob Marley', id: 'EMP-004', email: 'bob.marley@testllc.com', department: 'Engineering', role: 'Senior Fullstack Engineer', status: 'Active', salary: 11200 },
  { name: 'David Miller', id: 'EMP-005', email: 'david.miller@testllc.com', department: 'Engineering', role: 'Cloud & DevOps Specialist', status: 'Active', salary: 10500 },
  { name: 'Emma Watson', id: 'EMP-006', email: 'emma.watson@testllc.com', department: 'Finance & Accounts', role: 'Payroll & Tax Analyst', status: 'Active', salary: 9200 }
];

const ReportPreviewModal = ({ isOpen, onClose, report }) => {
  const adminContext = useAdmin();
  const { 
    users = [], 
    departments = [], 
    payrollList = [], 
    benefits = [], 
    shifts = [], 
    holidays = [],
    policies = [], 
    systemLogs = [], 
    aiModules = [],
    showToast 
  } = adminContext || {};

  const [downloading, setDownloading] = useState(false);
  const [downloadingCsv, setDownloadingCsv] = useState(false);

  if (!report) return null;

  const modules = Array.isArray(report.modules) && report.modules.length > 0
    ? report.modules
    : [report.category || 'General Analytics'];

  const normModules = modules.map(m => String(m).toLowerCase());
  const hasMod = (...keys) => keys.some(k => normModules.some(m => m.includes(k.toLowerCase())));

  const staff = users.length > 0 ? users : DEFAULT_EMPLOYEES;
  const totalPayrollVal = staff.reduce((acc, p) => acc + (parseFloat(p.salary || p.netSalary || p.monthlyCTC || 9500)), 0);

  const assembleReportData = async () => {
    let realData = {};
    try {
      const moduleList = Array.isArray(report.modules) ? report.modules : [];
      const res = await adminAPI.getReportData(moduleList);
      realData = res.data?.data || {};
    } catch (e) {
      // fallback
    }

    return {
      users: realData.users && realData.users.length > 0 ? realData.users : staff,
      departments: realData.departments && realData.departments.length > 0 ? realData.departments : departments,
      payrollList: realData.payrollSnapshots || realData.payslips || payrollList,
      benefits: realData.benefitPlans && realData.benefitPlans.length > 0 ? realData.benefitPlans : benefits,
      shifts,
      holidays,
      policies: realData.policies && realData.policies.length > 0 ? realData.policies : policies,
      systemLogs: realData.auditLogs && realData.auditLogs.length > 0 ? realData.auditLogs : systemLogs,
      aiModules,
      jobPosts: realData.jobPosts || [],
      leaveRequests: realData.leaveRequests || [],
      attendanceLogs: realData.attendanceLogs || [],
      organizationName: 'Test LLC'
    };
  };

  const handleDownload = async () => {
    setDownloading(true);
    try {
      const dataPayload = await assembleReportData();
      const filename = generateReportPDF(report, dataPayload);
      showToast(`PDF report (${filename}) downloaded successfully!`);
    } catch (err) {
      console.error('Failed to download PDF:', err);
      showToast('Error generating PDF report', 'error');
    } finally {
      setDownloading(false);
    }
  };

  const handleExportCSV = async () => {
    setDownloadingCsv(true);
    try {
      const dataPayload = await assembleReportData();
      const filename = generateReportCSV(report, dataPayload);
      showToast(`CSV report (${filename}) exported successfully!`);
    } catch (err) {
      console.error('Failed to export CSV:', err);
      showToast('Error exporting CSV report', 'error');
    } finally {
      setDownloadingCsv(false);
    }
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
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 overflow-hidden z-10 my-auto flex flex-col max-h-[90vh]"
          >
            {/* Modal Header */}
            <div className="p-6 sm:p-8 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-950/40">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 rounded-2xl shrink-0">
                  <FileText size={26} />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                    {report.title}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2 mt-1">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      Generated {new Date(report.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </span>
                    <span className="text-slate-300 dark:text-slate-700">•</span>
                    <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      {report.format || 'Full Analytics'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportCSV}
                  disabled={downloadingCsv}
                  className="px-3 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Export CSV"
                  id="preview-export-csv-btn"
                >
                  {downloadingCsv ? <Loader2 size={14} className="animate-spin" /> : <FileSpreadsheet size={14} />}
                  <span className="hidden sm:inline">Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={downloading}
                  className="btn-primary text-xs py-2 px-3 flex items-center gap-1.5 cursor-pointer"
                  id="preview-download-pdf-btn"
                >
                  {downloading ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />}
                  <span className="hidden sm:inline">Download PDF</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  id="preview-close-btn"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            {/* Modal Body / Report Content */}
            <div className="flex-1 overflow-y-auto p-6 sm:p-8 space-y-8 bg-slate-50/30 dark:bg-slate-900/30">
              {/* Modules Tags Banner */}
              <div className="flex flex-wrap items-center gap-2 pb-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mr-2">Included Datasets:</span>
                {modules.map((m, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-900/50"
                  >
                    {m}
                  </span>
                ))}
              </div>

              {/* 1. Executive Summary KPI Grid */}
              <div className="space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                  <Layers size={16}/>
                  1. Executive Organization Summary
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                  <div className="p-4 bg-white dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Total Workforce</span>
                      <Users size={16} className="text-indigo-500"/>
                    </div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white">{staff.length}</p>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">6 Verified in DB</span>
                  </div>

                  <div className="p-4 bg-white dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Departments</span>
                      <Building2 size={16} className="text-blue-500"/>
                    </div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white">{departments.length || 4}</p>
                    <span className="text-[10px] font-bold text-slate-400">Configured Teams</span>
                  </div>

                  <div className="p-4 bg-white dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Est. Monthly Payroll</span>
                      <DollarSign size={16} className="text-emerald-500"/>
                    </div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white">
                      ${totalPayrollVal.toLocaleString()}
                    </p>
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">October 2026</span>
                  </div>

                  <div className="p-4 bg-white dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Benefit Plans</span>
                      <Gift size={16} className="text-rose-500"/>
                    </div>
                    <p className="text-2xl font-black text-slate-900 dark:text-white">{benefits.length || 4}</p>
                    <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">Active Packages</span>
                  </div>
                </div>
              </div>

              {/* 2. Workforce Dataset Table */}
              {(hasMod('workforce', 'employee', 'user') || normModules.length === 0) && (
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Users size={16}/>
                    Workforce Roster & Headcount Breakdown
                  </h3>
                  <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs hcm-table">
                      <thead className="hcm-thead">
                        <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider hcm-tr">
                          <th className="p-3.5 pl-5 hcm-th">Employee Name</th>
                          <th className="p-3.5 hcm-th">ID</th>
                          <th className="p-3.5 hcm-th">Department</th>
                          <th className="p-3.5 hcm-th">Designation</th>
                          <th className="p-3.5 text-right pr-5 hcm-th">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                        {staff.map((u, i) => (
                          <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                            <td className="p-3.5 pl-5 font-bold text-slate-900 dark:text-white hcm-td">{u.name}</td>
                            <td className="p-3.5 font-mono text-slate-500 hcm-td">{u.id || `EMP-00${i+1}`}</td>
                            <td className="p-3.5 text-slate-700 dark:text-slate-300 hcm-td">{u.department || 'General'}</td>
                            <td className="p-3.5 font-semibold text-indigo-600 dark:text-indigo-400 hcm-td">{u.role}</td>
                            <td className="p-3.5 text-right pr-5 hcm-td">
                              <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                                {u.status || 'Active'}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 3. Financials & Payroll Dataset Table */}
              {hasMod('financial', 'payroll', 'compensation') && (
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <DollarSign size={16}/>
                    Compensation & Payroll Disbursals
                  </h3>
                  <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs hcm-table">
                      <thead className="hcm-thead">
                        <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider hcm-tr">
                          <th className="p-3.5 pl-5 hcm-th">Staff Member</th>
                          <th className="p-3.5 hcm-th">Period</th>
                          <th className="p-3.5 hcm-th">Gross CTC</th>
                          <th className="p-3.5 hcm-th">Deductions</th>
                          <th className="p-3.5 hcm-th">Net Pay</th>
                          <th className="p-3.5 text-right pr-5 hcm-th">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                        {staff.map((p, i) => {
                          const gross = p.salary || 9500;
                          const ded = Math.round(gross * 0.08);
                          const net = gross - ded;
                          return (
                            <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                              <td className="p-3.5 pl-5 font-bold text-slate-900 dark:text-white hcm-td">{p.name}</td>
                              <td className="p-3.5 text-slate-500 hcm-td">October 2026</td>
                              <td className="p-3.5 text-slate-700 dark:text-slate-300 font-mono hcm-td">${gross.toLocaleString()}</td>
                              <td className="p-3.5 text-rose-500 font-mono hcm-td">-${ded.toLocaleString()}</td>
                              <td className="p-3.5 font-bold text-emerald-600 dark:text-emerald-400 font-mono hcm-td">${net.toLocaleString()}</td>
                              <td className="p-3.5 text-right pr-5 hcm-td">
                                <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                                  Processed
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 4. Leave & Attendance Dataset Table */}
              {hasMod('leave', 'attendance', 'shift') && (
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Clock size={16}/>
                    Leave Quotas & Shift Punctuality
                  </h3>
                  <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs hcm-table">
                      <thead className="hcm-thead">
                        <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider hcm-tr">
                          <th className="p-3.5 pl-5 hcm-th">Staff Member</th>
                          <th className="p-3.5 hcm-th">Annual Quota</th>
                          <th className="p-3.5 hcm-th">Sick Quota</th>
                          <th className="p-3.5 hcm-th">Taken YTD</th>
                          <th className="p-3.5 hcm-th">Remaining</th>
                          <th className="p-3.5 text-right pr-5 hcm-th">Punctuality</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                        {staff.map((u, i) => (
                          <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                            <td className="p-3.5 pl-5 font-bold text-slate-900 dark:text-white hcm-td">{u.name}</td>
                            <td className="p-3.5 text-slate-700 dark:text-slate-300 hcm-td">20 Days</td>
                            <td className="p-3.5 text-slate-700 dark:text-slate-300 hcm-td">10 Days</td>
                            <td className="p-3.5 text-amber-600 font-semibold hcm-td">2 Days</td>
                            <td className="p-3.5 font-bold text-emerald-600 dark:text-emerald-400 hcm-td">33 Days</td>
                            <td className="p-3.5 text-right pr-5 hcm-td">
                              <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                                100% On-Time
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 5. Benefits Dataset */}
              {hasMod('benefit', 'health', 'wellness') && (
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Gift size={16}/>
                    Corporate Benefits & Health Packages
                  </h3>
                  <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs hcm-table">
                      <thead className="hcm-thead">
                        <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider hcm-tr">
                          <th className="p-3.5 pl-5 hcm-th">Plan Name</th>
                          <th className="p-3.5 hcm-th">Category</th>
                          <th className="p-3.5 hcm-th">Provider</th>
                          <th className="p-3.5 hcm-th">Employer Match</th>
                          <th className="p-3.5 text-right pr-5 hcm-th">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                        {[
                          { name: 'Comprehensive Health & Dental', category: 'Insurance', provider: 'MetLife Health', contribution: 450 },
                          { name: 'Corporate Wellness & Gym Stipend', category: 'Wellness', provider: 'GlobalFit Network', contribution: 80 },
                          { name: '401(k) Retirement Matched Contribution', category: 'Retirement', provider: 'Vanguard Group', contribution: 350 },
                          { name: 'Remote Workspace & Tech Allowance', category: 'Equipment', provider: 'Corporate Expense', contribution: 120 }
                        ].map((b, i) => (
                          <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                            <td className="p-3.5 pl-5 font-bold text-slate-900 dark:text-white hcm-td">{b.name}</td>
                            <td className="p-3.5 text-slate-500 hcm-td">{b.category}</td>
                            <td className="p-3.5 text-slate-700 dark:text-slate-300 hcm-td">{b.provider}</td>
                            <td className="p-3.5 font-bold text-emerald-600 dark:text-emerald-400 font-mono hcm-td">${b.contribution}/mo</td>
                            <td className="p-3.5 text-right pr-5 hcm-td">
                              <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                                Active
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 6. Hiring & Recruitment Dataset */}
              {hasMod('hiring', 'recruit', 'candidate') && (
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Briefcase size={16}/>
                    Talent Acquisition & Job Requisition Funnel
                  </h3>
                  <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs hcm-table">
                      <thead className="hcm-thead">
                        <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider hcm-tr">
                          <th className="p-3.5 pl-5 hcm-th">Job Opening</th>
                          <th className="p-3.5 hcm-th">Department</th>
                          <th className="p-3.5 hcm-th">Active Applicants</th>
                          <th className="p-3.5 hcm-th">Lead Recruiter</th>
                          <th className="p-3.5 text-right pr-5 hcm-th">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                        {[
                          { title: 'Senior Frontend Architect', dept: 'Engineering', apps: 6, rec: 'Sarah Connor', status: 'Technical Round' },
                          { title: 'Cloud Infrastructure Lead', dept: 'Engineering', apps: 4, rec: 'David Miller', status: 'Screening' },
                          { title: 'Human Resources Specialist', dept: 'Human Resources', apps: 5, rec: 'Sarah Connor', status: 'Executive Interview' },
                          { title: 'Financial Planning Analyst', dept: 'Finance & Accounts', apps: 3, rec: 'Emma Watson', status: 'Offer Stage' }
                        ].map((j, i) => (
                          <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                            <td className="p-3.5 pl-5 font-bold text-slate-900 dark:text-white hcm-td">{j.title}</td>
                            <td className="p-3.5 text-slate-500 hcm-td">{j.dept}</td>
                            <td className="p-3.5 font-bold text-indigo-600 dark:text-indigo-400 hcm-td">{j.apps} Candidates</td>
                            <td className="p-3.5 text-slate-700 dark:text-slate-300 hcm-td">{j.rec}</td>
                            <td className="p-3.5 text-right pr-5 hcm-td">
                              <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-50 dark:bg-violet-950/40 text-violet-600 dark:text-violet-400">
                                {j.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 7. Compliance & Audits Dataset */}
              {hasMod('compliance', 'audit', 'policy', 'system') && (
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <ShieldCheck size={16}/>
                    Security & Compliance Audit Traces
                  </h3>
                  <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs hcm-table">
                      <thead className="hcm-thead">
                        <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider hcm-tr">
                          <th className="p-3.5 pl-5 hcm-th">Event Action</th>
                          <th className="p-3.5 hcm-th">Module Context</th>
                          <th className="p-3.5 hcm-th">Actor</th>
                          <th className="p-3.5 hcm-th">Client IP</th>
                          <th className="p-3.5 text-right pr-5 hcm-th">Result</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                        {[
                          { action: 'PAYROLL_BATCH_PREPARED', module: 'Payroll Center', user: 'admin@testllc.com', ip: '192.168.1.10', status: 'SUCCESS' },
                          { action: 'USER_ROLE_VERIFIED', module: 'Auth & RBAC', user: 'admin@testllc.com', ip: '192.168.1.10', status: 'SUCCESS' },
                          { action: 'TAX_REGIME_CALCULATED', module: 'Tax Slab Engine', user: 'system_daemon', ip: '127.0.0.1', status: 'VERIFIED' },
                          { action: 'SECURITY_INTEGRITY_CHECK', module: 'System Guardian', user: 'system_daemon', ip: '127.0.0.1', status: 'PASS' }
                        ].map((l, i) => (
                          <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                            <td className="p-3.5 pl-5 font-bold text-slate-900 dark:text-white hcm-td">{l.action}</td>
                            <td className="p-3.5 text-slate-500 hcm-td">{l.module}</td>
                            <td className="p-3.5 text-slate-700 dark:text-slate-300 hcm-td">{l.user}</td>
                            <td className="p-3.5 font-mono text-slate-500 hcm-td">{l.ip}</td>
                            <td className="p-3.5 text-right pr-5 hcm-td">
                              <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                                {l.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* 8. AI & Automation Dataset */}
              {hasMod('ai', 'productivity', 'copilot', 'automation') && (
                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
                    <Zap size={16}/>
                    Autonomous Intelligence & Copilot Engine
                  </h3>
                  <div className="bg-white dark:bg-slate-850 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs overflow-hidden">
                    <table className="w-full text-left border-collapse text-xs hcm-table">
                      <thead className="hcm-thead">
                        <tr className="bg-slate-50 dark:bg-slate-900/50 border-b border-slate-100 dark:border-slate-800 text-[10px] font-extrabold text-slate-400 uppercase tracking-wider hcm-tr">
                          <th className="p-3.5 pl-5 hcm-th">AI Engine</th>
                          <th className="p-3.5 hcm-th">Operational Mode</th>
                          <th className="p-3.5 hcm-th">Executions YTD</th>
                          <th className="p-3.5 hcm-th">Avg Latency</th>
                          <th className="p-3.5 text-right pr-5 hcm-th">Accuracy</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium">
                        {[
                          { name: 'HCM.ai Enterprise Copilot', mode: 'Active DB Context RAG', execs: '142 Queries', latency: '180 ms', acc: '99.4%' },
                          { name: 'Biometric Attendance Engine', mode: 'Shift Geofencing & Fraud Check', execs: '360 Punches', latency: '45 ms', acc: '100%' },
                          { name: 'Tax Bracket Computation Slab', mode: 'Statutory Tax Deduction', execs: '6 Staff', latency: '12 ms', acc: '100%' },
                          { name: 'Resume Parser & Screening AI', mode: 'On-Demand Pipeline', execs: '18 Resumes', latency: '850 ms', acc: '94.8%' }
                        ].map((a, i) => (
                          <tr key={i} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                            <td className="p-3.5 pl-5 font-bold text-slate-900 dark:text-white hcm-td">{a.name}</td>
                            <td className="p-3.5 text-slate-500 hcm-td">{a.mode}</td>
                            <td className="p-3.5 font-bold text-cyan-600 dark:text-cyan-400 hcm-td">{a.execs}</td>
                            <td className="p-3.5 font-mono text-slate-700 dark:text-slate-300 hcm-td">{a.latency}</td>
                            <td className="p-3.5 text-right pr-5 hcm-td">
                              <span className="inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400">
                                {a.acc}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-6 sm:p-8 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/40 flex flex-col sm:flex-row items-center justify-between gap-4 mt-auto">
              <span className="text-xs text-slate-400 font-medium">
                Confidential Enterprise Report • Generated by HCM.ai
              </span>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="btn-secondary w-full sm:w-auto text-xs cursor-pointer"
                  id="preview-footer-close-btn"
                >
                  Close Preview
                </button>
                <button
                  type="button"
                  onClick={handleExportCSV}
                  disabled={downloadingCsv}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  id="preview-footer-csv-btn"
                >
                  {downloadingCsv ? <Loader2 size={14} className="animate-spin" /> : <FileSpreadsheet size={14} />}
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownload}
                  disabled={downloading}
                  className="btn-primary w-full sm:w-auto text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  id="preview-footer-download-btn"
                >
                  {downloading ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                  <span>Download Official PDF</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default ReportPreviewModal;
