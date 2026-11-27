import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HelpCircle, ChevronDown } from 'lucide-react';
import { cn } from '../../utils/cn';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

export default function FaqSection() {
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  return (
    <section id="faq" className="pt-16 pb-24">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-20">
          <motion.div {...fadeIn}>
            <span className="text-[10px] font-black text-[#5145E5] uppercase tracking-[0.4em] mb-4 inline-block">Frequently Asked</span>
            <h2 className="text-4xl lg:text-6xl font-black text-[#20264A] tracking-tighter leading-none mb-10">Commonly Asked <br /> Knowledge.</h2>
            <p className="text-lg text-[#47507A] font-medium leading-relaxed tracking-tight mb-10">Find quick answers to common questions about our platform and how it integrates into your existing workflows.</p>
            <div className="p-8 bg-white/75 backdrop-blur-xl rounded-[2.5rem] border border-white/85 shadow-[0_18px_45px_-14px_rgba(38,57,200,0.12)] flex items-center gap-6">
              <div className="p-4 bg-[#EDE9FF] text-[#5145E5] rounded-2xl">
                <HelpCircle size={28} />
              </div>
              <div>
                <p className="font-bold text-[#20264A] tracking-tight">Need dedicated support?</p>
                <a href="#contact" className="px-4 py-2 bg-gradient-to-r from-[#5B4DF0] to-[#2639C8] text-white rounded-xl text-xs font-bold hover:brightness-110 transition-all mt-2 inline-block shadow-md">Contact Support Desk</a>
              </div>
            </div>
          </motion.div>

          <div className="space-y-4">
            {[
              { q: 'Can we assign employees to multiple client locations?', a: 'Yes, you can create unlimited client sites with custom geofence radii and assign each employee to their deployment location.' },
              { q: 'How does geo-tagged & photo-proof attendance work?', a: 'Employees check in from the app with live GPS coordinates, timestamp verification, and photo proof—and Admins can filter attendance by location.' },
              { q: 'Can Admins upload docs & configure required fields?', a: 'Yes, Admins can attach employee documents during onboarding, toggle which standard fields are required, and create custom fields.' },
              { q: 'What user roles are supported?', a: 'PeopleSite includes dedicated portals for Admin, HR Manager, Team Manager, and Employee with granular permissions.' },
              { q: 'Is our workforce data secure?', a: 'We employ bank-grade encryption, role-based access control, and continuous audit logging to protect all employee records.' },
            ].map((item, i) => (
              <motion.div
                key={i}
                {...fadeIn}
                transition={{ delay: i * 0.1 }}
                onClick={() => setOpenFaqIndex(openFaqIndex === i ? null : i)}
                className="p-6 rounded-2xl bg-white/70 backdrop-blur-xl border border-white/85 shadow-[0_12px_32px_-12px_rgba(38,57,200,0.1)] cursor-pointer hover:bg-white/90 hover:border-[#5145E5]/30 transition-all"
              >
                <div className="flex items-center justify-between">
                  <h4 className="text-lg font-black text-[#20264A] tracking-tight">{item.q}</h4>
                  <ChevronDown size={20} className={cn("text-[#5C648D] transition-transform duration-300", openFaqIndex === i && "rotate-180 text-[#5145E5]")} />
                </div>
                <AnimatePresence>
                  {openFaqIndex === i && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}>
                      <p className="mt-4 text-sm font-medium text-[#47507A] leading-relaxed">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
