import React from 'react';
import { motion } from 'framer-motion';
import { Star } from 'lucide-react';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

export default function Testimonials() {
  return (
    <section className="pt-20 pb-20 bg-white/35 backdrop-blur-md text-[#20264A] border-y border-white/70">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div {...fadeIn} className="text-center max-w-3xl mx-auto mb-20 space-y-4">
          <span className="text-[10px] font-black text-[#5145E5] uppercase tracking-[0.4em]">Customer Success</span>
          <h2 className="text-4xl lg:text-5xl font-black tracking-tighter text-[#20264A]">Loved by Industry Leaders</h2>
          <p className="text-[#47507A] font-medium">Join 500+ enterprises modernizing their workforce with our platform.</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {[
            { name: 'Sarah Jenkins', role: 'Operations Director', co: 'Apex Manpower', quote: "Managing 400+ field staff across 18 client sites with GPS and photo-proof attendance became effortless." },
            { name: 'David Chen', role: 'HR Head', co: 'Metro Facility Group', quote: "Admin document uploads and custom onboarding fields saved our HR team hours every single week." },
            { name: 'Marcus Aurelius', role: 'Founder', co: 'Vanguard Staffing', quote: "The cleanest workforce & location attendance interface I've seen. Our supervisors love using it." },
          ].map((t, i) => (
            <motion.div
              key={i}
              {...fadeIn}
              transition={{ delay: i * 0.1 }}
              className="p-10 rounded-[3rem] bg-white/75 backdrop-blur-xl border border-white/85 shadow-[0_18px_45px_-14px_rgba(38,57,200,0.12)] hover:shadow-[0_24px_55px_-14px_rgba(81,69,229,0.2)] transition-all flex flex-col justify-between group"
            >
              <div className="flex gap-1 mb-8">
                {[1, 2, 3, 4, 5].map(s => <Star key={s} size={16} fill="currentColor" className="text-amber-400" />)}
              </div>
              <p className="text-xl font-bold italic text-[#47507A] leading-relaxed mb-10 group-hover:text-[#20264A] transition-colors flex-1">"{t.quote}"</p>
              <div className="flex items-center gap-5 mt-auto">
                <div className="w-12 h-12 bg-[#EDE9FF] text-[#5145E5] rounded-2xl flex items-center justify-center text-lg font-black shrink-0">{t.name[0]}</div>
                <div>
                  <p className="font-black tracking-tight text-[#20264A]">{t.name}</p>
                  <p className="text-[10px] font-bold text-[#5145E5] uppercase tracking-widest">{t.role} • {t.co}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
