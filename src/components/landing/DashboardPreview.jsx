import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Play, Activity, Users, FileText, CheckCircle } from 'lucide-react';
import { cn } from '../../utils/cn';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

export default function DashboardPreview() {
  const [activeTab, setActiveTab] = useState(0);
  const tabs = ['Admin Center', 'Employee Hub', 'Locations & Geo', 'Team Manager'];

  // Mock dashboard content components to make it interactive
  const renderDashboardContent = () => {
    switch(activeTab) {
      case 0:
        return (
          <div className="w-full h-full bg-[#F4F6FF] p-6 flex flex-col gap-4">
            <div className="flex gap-4 h-1/3">
              <div className="flex-1 bg-white rounded-xl shadow-sm border border-[#5145E5]/10 p-4">
                <p className="text-xs font-bold text-[#5C648D] mb-2">Total Deployed Staff</p>
                <div className="text-3xl font-black text-[#20264A]">1,248</div>
                <div className="text-[10px] text-emerald-600 font-bold mt-1">Across 24 Client Sites</div>
              </div>
              <div className="flex-1 bg-white rounded-xl shadow-sm border border-[#5145E5]/10 p-4">
                <p className="text-xs font-bold text-[#5C648D] mb-2">Geo Check-Ins Today</p>
                <div className="text-3xl font-black text-[#20264A]">98.6%</div>
                <div className="text-[10px] text-[#5145E5] font-bold mt-1">Photo &amp; GPS Verified</div>
              </div>
            </div>
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-[#5145E5]/10 p-4 flex flex-col">
              <p className="text-xs font-bold text-[#5C648D] mb-4">Site Attendance Overview</p>
              <div className="flex-1 border-b border-l border-[#5145E5]/10 relative">
                <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                  <motion.path 
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.5, ease: "easeInOut" }}
                    d="M0 80 Q 25 50 50 60 T 100 20" 
                    fill="none" 
                    stroke="#5145E5" 
                    strokeWidth="2.5" 
                  />
                  <motion.path 
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 1.5, ease: "easeInOut", delay: 0.2 }}
                    d="M0 90 Q 25 70 50 80 T 100 40" 
                    fill="none" 
                    stroke="#10b981" 
                    strokeWidth="2" 
                    className="opacity-60"
                  />
                </svg>
              </div>
            </div>
          </div>
        );
      case 1:
        return (
          <div className="w-full h-full bg-[#F4F6FF] p-6 flex flex-col gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-[#5145E5]/10 p-6 flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#EDE9FF] text-[#5145E5] flex items-center justify-center font-black text-lg">SM</div>
              <div>
                <div className="text-lg font-black text-[#20264A]">Welcome back, Sarah!</div>
                <div className="text-sm text-[#5C648D]">Field Supervisor • Downtown Tech Park Site</div>
              </div>
            </div>
            <div className="flex gap-4 flex-1">
              <div className="flex-1 bg-white rounded-xl shadow-sm border border-[#5145E5]/10 p-4">
                <p className="text-xs font-bold text-[#5C648D] mb-4">Uploaded Employee Docs</p>
                <div className="space-y-3">
                  {['National ID Proof', 'Site Safety Certificate', 'Deployment Contract'].map((doc, i) => (
                    <div key={i} className="flex items-center justify-between text-xs font-semibold text-[#20264A] bg-[#F4F6FF] px-3 py-2 rounded-lg">
                      <span>{doc}</span>
                      <span className="text-[10px] text-emerald-600 font-bold">Verified</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="flex-1 bg-white rounded-xl shadow-sm border border-[#5145E5]/10 p-4">
                <p className="text-xs font-bold text-[#5C648D] mb-4">Leave Balance</p>
                <div className="text-3xl font-black text-[#20264A]">14 <span className="text-sm font-medium text-[#5C648D]">days</span></div>
                <p className="text-[11px] text-[#5145E5] font-bold mt-2">Last Geo Check-In: 09:02 AM</p>
              </div>
            </div>
          </div>
        );
      case 2:
        return (
          <div className="w-full h-full bg-[#F4F6FF] p-6 flex flex-col gap-4">
            <div className="grid grid-cols-3 gap-4">
              {[
                { site: 'Downtown Hub', staff: '340 Staff', rate: '99.1% Present' },
                { site: 'Airport Terminal 2', staff: '412 Staff', rate: '98.4% Present' },
                { site: 'North Logistics Park', staff: '496 Staff', rate: '97.8% Present' },
              ].map((loc, idx) => (
                <div key={idx} className="bg-white rounded-xl shadow-sm border border-[#5145E5]/10 p-4">
                  <p className="text-xs font-black text-[#20264A]">{loc.site}</p>
                  <p className="text-[11px] text-[#5C648D] mt-1">{loc.staff}</p>
                  <p className="text-xs font-bold text-emerald-600 mt-2">{loc.rate}</p>
                </div>
              ))}
            </div>
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-[#5145E5]/10 p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#5C648D]">Geofence Enforcement</p>
                <p className="text-xl font-black text-[#20264A] mt-1">100m Radius • Photo Proof Active</p>
              </div>
              <span className="px-3 py-1.5 rounded-full bg-[#EDE9FF] text-[#5145E5] text-xs font-bold">Live GPS Sync</span>
            </div>
          </div>
        );
      default:
        return (
          <div className="w-full h-full bg-[#F4F6FF] p-6 flex flex-col gap-4">
            <div className="bg-white rounded-xl shadow-sm border border-[#5145E5]/10 p-5 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#5C648D]">Team Manager Queue</p>
                <p className="text-xl font-black text-[#20264A] mt-1">Pending Leave &amp; Shift Approvals</p>
              </div>
              <span className="px-3 py-1.5 rounded-full bg-emerald-50 text-emerald-600 text-xs font-bold">6 Ready</span>
            </div>
            <div className="flex-1 bg-white rounded-xl shadow-sm border border-[#5145E5]/10 p-5 grid grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-[#F4F6FF]">
                <p className="text-xs font-bold text-[#5C648D]">Site Shift Coverage</p>
                <p className="text-2xl font-black text-[#20264A] mt-1">97.5%</p>
              </div>
              <div className="p-4 rounded-xl bg-[#F4F6FF]">
                <p className="text-xs font-bold text-[#5C648D]">KPI Reviews Completed</p>
                <p className="text-2xl font-black text-[#5145E5] mt-1">92%</p>
              </div>
            </div>
          </div>
        );
    }
  };

  return (
    <section className="pt-12 pb-16">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div {...fadeIn} className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <h2 className="text-4xl lg:text-5xl font-black text-[#20264A] tracking-tighter leading-none">Designed for <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5145E5] to-[#2639C8]">Visual High Fidelity</span></h2>
          <p className="text-lg text-[#47507A] font-medium tracking-tight">Experience our premium interfaces designed for every role.</p>
        </motion.div>

        <div className="p-4 bg-white/45 backdrop-blur-xl rounded-[4rem] border border-white/80 shadow-[0_24px_65px_-18px_rgba(38,57,200,0.16)]">
          <div className="bg-white/80 backdrop-blur-xl rounded-[3rem] shadow-2xl overflow-hidden border border-white">
            <div className="p-8 lg:p-12">
              <div className="flex flex-wrap items-center justify-center gap-3 lg:gap-6 mb-12">
                {tabs.map((tab, i) => (
                  <button 
                    key={i} 
                    onClick={() => setActiveTab(i)}
                    className={cn(
                      "px-8 py-3.5 rounded-2xl text-xs font-black uppercase tracking-widest transition-all cursor-pointer",
                      activeTab === i
                        ? "bg-gradient-to-r from-[#5B4DF0] via-[#5145E5] to-[#2639C8] text-white shadow-[0_12px_26px_-6px_rgba(81,69,229,0.4)]"
                        : "text-[#47507A] bg-white/70 hover:bg-white hover:text-[#20264A] border border-white/85"
                    )}>
                    {tab}
                  </button>
                ))}
              </div>
              <div className="aspect-video bg-[#F4F6FF] rounded-[2.5rem] border border-[#5145E5]/10 flex items-center justify-center relative overflow-hidden group">
                
                {/* Interactive Dashboard Content */}
                <div className="absolute inset-0 z-10">
                  {renderDashboardContent()}
                </div>

                {/* Overlay for "Play Video" effect */}
                <div className="absolute inset-0 bg-[#5145E5]/5 z-20 pointer-events-none group-hover:bg-transparent transition-colors duration-500" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
