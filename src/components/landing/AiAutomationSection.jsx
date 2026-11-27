import React from 'react';
import { motion } from 'framer-motion';
import { Brain, Bot, TrendingUp, CheckCircle2 } from 'lucide-react';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

export default function AiAutomationSection() {
  return (
    <section className="pt-8 pb-16 overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row items-center gap-16 lg:gap-20">
          <motion.div {...fadeIn} className="w-full lg:w-1/2 space-y-8">
            <div className="p-8 sm:p-10 bg-white/75 backdrop-blur-xl text-[#20264A] border border-white/85 shadow-[0_24px_60px_-16px_rgba(38,57,200,0.16)] relative rounded-[3rem] sm:rounded-[3.5rem] overflow-hidden group">
              <div className="absolute inset-x-0 bottom-0 h-[3px] bg-gradient-to-r from-[#5B4DF0] to-[#2639C8] transition-all duration-1000 group-hover:scale-x-110" />
              <div className="flex items-center gap-4 mb-10">
                <div className="p-4 bg-gradient-to-br from-[#5B4DF0] to-[#2639C8] rounded-2xl shadow-xl shadow-[#5145E5]/30">
                  <Brain size={32} className="text-white" />
                </div>
                <div>
                  <h4 className="text-2xl font-black tracking-tight text-[#20264A]">Site Intelligence v4.0</h4>
                  <p className="text-[10px] font-black text-[#5145E5] uppercase tracking-[0.3em] mt-1">Geofence &amp; Workforce Module Active</p>
                </div>
              </div>
              <div className="space-y-8">
                {[
                  { label: 'Geo-Tag & Photo Verification', score: 99 },
                  { label: 'Multi-Site Shift Coverage', score: 96 },
                  { label: 'Employee Docs Compliance', score: 94 },
                ].map((item, i) => (
                  <div key={i}>
                    <div className="flex justify-between items-center text-xs font-black uppercase tracking-widest mb-1.5">
                      <span className="text-[#20264A]">{item.label}</span>
                      <span className="text-[#5145E5]">{item.score}%</span>
                    </div>
                    <div className="h-2 bg-[#E9E4FF] rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} whileInView={{ width: `${item.score}%` }} transition={{ duration: 1.5, delay: i * 0.2 }} className="h-full bg-gradient-to-r from-[#5B4DF0] to-[#2639C8] rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              <div className="bg-white/70 backdrop-blur-xl p-6 sm:p-8 rounded-[2.5rem] border border-white/85 shadow-[0_14px_35px_-12px_rgba(38,57,200,0.12)]">
                <div className="p-3 bg-[#EDE9FF] text-[#5145E5] rounded-xl mb-4 w-fit">
                  <Bot size={24} />
                </div>
                <p className="text-xl font-black text-[#20264A] mb-2">Smart Copilot</p>
                <p className="text-xs text-[#47507A] font-medium leading-relaxed tracking-tight">Instant workforce answers, site headcount &amp; attendance summaries.</p>
              </div>
              <div className="bg-white/70 backdrop-blur-xl p-6 sm:p-8 rounded-[2.5rem] border border-white/85 shadow-[0_14px_35px_-12px_rgba(38,57,200,0.12)]">
                <div className="p-3 bg-emerald-50 text-emerald-600 rounded-xl mb-4 w-fit">
                  <TrendingUp size={24} />
                </div>
                <p className="text-xl font-black text-[#20264A] mb-2">Geofence Guard</p>
                <p className="text-xs text-[#47507A] font-medium leading-relaxed tracking-tight">Radius-enforced check-ins with timestamp and photo verification.</p>
              </div>
            </div>
          </motion.div>

          <motion.div {...fadeIn} className="w-full lg:w-1/2 space-y-6">
            <span className="text-[10px] font-black text-[#5145E5] uppercase tracking-[0.4em] inline-block">Location-First Operations</span>
            <h2 className="text-4xl lg:text-6xl font-black text-[#20264A] tracking-tighter leading-none">
              Verified Attendance. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5145E5] to-[#2639C8]">Every Client Site.</span>
            </h2>
            <p className="text-lg lg:text-xl text-[#47507A] font-medium leading-relaxed tracking-tight">
              Deploy distributed manpower across scattered client sites with confidence. Track GPS check-ins, photo proofs, employee documents, and custom onboarding fields in one unified console.
            </p>
            <ul className="space-y-4 pt-2">
              {['GPS Geofence & Photo-Proof Check-Ins', 'Admin Employee Docs & Custom Field Builder', 'Location-Wise Attendance Filtering & Audits', 'Automated Shift & Overtime Policy Rules'].map((item, i) => (
                <li key={i} className="flex items-center gap-4">
                  <div className="w-6 h-6 rounded-full bg-emerald-100/80 text-emerald-600 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={16} />
                  </div>
                  <span className="text-sm font-bold text-[#20264A] tracking-tight">{item}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
