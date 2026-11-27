import React from 'react';
import { motion } from 'framer-motion';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

export default function HowItWorksSection() {
  return (
    <section className="pt-16 pb-16">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <motion.div {...fadeIn} className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <span className="text-[10px] font-black text-[#5145E5] uppercase tracking-[0.4em]">Implementation</span>
          <h2 className="text-4xl lg:text-6xl font-black text-[#20264A] tracking-tighter">Your journey to <br /> smart HR in 4 steps</h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 relative">
          {/* Connector Line */}
          <div className="hidden lg:block absolute top-[60px] inset-x-32 h-[2px] border-[#5145E5]/25 border-dashed border-t-2" />

          {[
            { step: '01', title: 'Setup Locations', desc: 'Create client sites, geofences, departments and custom fields in minutes.' },
            { step: '02', title: 'Add Workforce', desc: 'Assign employees to sites, upload docs and configure required fields.' },
            { step: '03', title: 'Track Attendance', desc: 'Capture GPS geo-tagged, timestamped and photo-proof check-ins.' },
            { step: '04', title: 'Monitor & Scale', desc: 'Filter attendance by location and export real-time compliance reports.' },
          ].map((item, i) => (
            <motion.div
              key={i}
              {...fadeIn}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center text-center space-y-4 relative z-10 group"
            >
              <div className="w-16 h-16 bg-white/80 backdrop-blur-xl border-2 border-[#5145E5] rounded-full flex items-center justify-center text-xl font-black text-[#5145E5] shadow-[0_14px_30px_-8px_rgba(81,69,229,0.28)] group-hover:bg-gradient-to-br group-hover:from-[#5B4DF0] group-hover:to-[#2639C8] group-hover:text-white transition-all duration-300">
                {item.step}
              </div>
              <h4 className="text-2xl font-black text-[#20264A] tracking-tight">{item.title}</h4>
              <p className="text-sm font-medium text-[#47507A] tracking-tight leading-relaxed max-w-[200px]">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
