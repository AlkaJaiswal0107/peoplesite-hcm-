import React from 'react';
import { motion } from 'framer-motion';
import { Search, Zap, Calendar, DollarSign, Target, Heart, ShieldCheck, BarChart3, ChevronRight } from 'lucide-react';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

const stagger = {
  whileInView: {
    transition: {
      staggerChildren: 0.1
    }
  }
};

export default function FeaturesSection({ setActiveFeature }) {
  return (
    <section id="features" className="pt-12 pb-24">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div {...fadeIn} className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-[10px] font-black text-[#5145E5] uppercase tracking-[0.4em]">Core Capabilities</span>
          <h2 className="text-4xl lg:text-5xl font-black text-[#20264A] tracking-tighter">Everything you need to <br /> scale your workforce</h2>
          <p className="text-base text-[#47507A] font-medium tracking-tight">Our platform brings together all aspects of HCM into a single, cohesive intelligent ecosystem.</p>
        </motion.div>

        <motion.div
          variants={stagger}
          initial="initial"
          whileInView="whileInView"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {[
            { icon: Search, title: 'Locations & Sites', desc: 'Assign distributed staff across scattered client locations and geofences.' },
            { icon: Zap, title: 'Smart Onboarding', desc: 'Employee document storage, custom fields, and workflow assignment.' },
            { icon: Calendar, title: 'Geo & Photo Attendance', desc: 'App-based attendance with GPS geo-tagging, timestamps, and photo proof.' },
            { icon: Target, title: 'Shift & Overtime Rules', desc: 'Configure site shift schedules and flexible overtime policies.' },
            { icon: Target, title: 'Performance KPI', desc: 'Real-time objective tracking and balanced scorecards for teams.' },
            { icon: Heart, title: 'Leave & Approvals', desc: 'Streamlined multi-level leave and team approval workflows.' },
            { icon: ShieldCheck, title: 'Compliance Center', desc: 'Immutable audit logs and organizational policy alignment tools.' },
            { icon: BarChart3, title: 'Reports & Analytics', desc: 'Deep-dive visualization of location attendance and workforce metrics.' },
          ].map((feat, i) => (
            <motion.div
              key={i}
              variants={fadeIn}
              whileHover={{ y: -8 }}
              className="bg-white/70 backdrop-blur-xl p-8 rounded-3xl border border-white/85 shadow-[0_18px_45px_-14px_rgba(38,57,200,0.12)] hover:shadow-[0_24px_55px_-14px_rgba(81,69,229,0.2)] transition-all flex flex-col justify-between group"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 bg-[#EDE9FF] text-[#5145E5] rounded-xl w-fit shrink-0 group-hover:bg-gradient-to-br group-hover:from-[#5B4DF0] group-hover:to-[#2639C8] group-hover:text-white transition-all">
                  <feat.icon size={24} />
                </div>
                <h4 className="text-base font-black text-[#20264A] tracking-tight leading-snug">{feat.title}</h4>
              </div>
              <p className="text-sm font-medium text-[#47507A] leading-relaxed flex-1">{feat.desc}</p>
              <div className="mt-5 pt-4 border-t border-[#5145E5]/10 flex items-center justify-between">
                <button 
                  onClick={() => setActiveFeature && setActiveFeature(feat)}
                  className="text-xs font-bold text-[#5145E5] flex items-center gap-1 group-hover:translate-x-1 transition-all cursor-pointer"
                >
                  Learn More <ChevronRight size={14}/>
                </button>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
