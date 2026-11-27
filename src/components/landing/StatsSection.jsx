import React from 'react';
import { motion } from 'framer-motion';
import { Zap, ShieldCheck, Users, Brain } from 'lucide-react';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

export default function StatsSection() {
  return (
    <section className="pt-20 pb-12">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
          {[
            { label: 'Geo Check-In', val: '99.4%', desc: 'GPS & photo verified', icon: Zap },
            { label: 'System Uptime', val: '99.9%', desc: 'Enterprise reliability', icon: ShieldCheck },
            { label: 'Role Portals', val: '4', desc: 'Admin, HR, Manager, Staff', icon: Users },
            { label: 'Live Site Insights', val: '24/7', desc: 'Location-wise analytics', icon: Brain },
          ].map((stat, i) => (
            <motion.div
              key={i}
              {...fadeIn}
              transition={{ delay: i * 0.1 }}
              className="p-8 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/85 shadow-[0_18px_45px_-14px_rgba(38,57,200,0.12)] hover:shadow-[0_24px_55px_-14px_rgba(81,69,229,0.28)] hover:bg-gradient-to-br hover:from-[#5B4DF0] hover:to-[#2639C8] transition-all group flex flex-col justify-between"
            >
              <div className="p-4 bg-[#EDE9FF] text-[#5145E5] rounded-2xl mb-6 group-hover:bg-white/20 group-hover:text-white transition-colors w-fit">
                <stat.icon size={28} />
              </div>
              <h3 className="text-5xl font-black text-[#20264A] mb-2 tracking-tighter group-hover:text-white">{stat.val}</h3>
              <p className="text-sm font-black text-[#20264A] uppercase tracking-widest group-hover:text-white/90 mb-1">{stat.label}</p>
              <p className="text-xs font-bold text-[#5C648D] uppercase tracking-widest group-hover:text-white/70">{stat.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
