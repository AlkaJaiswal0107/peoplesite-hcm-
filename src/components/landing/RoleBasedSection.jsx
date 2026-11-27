import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import { cn } from '../../utils/cn';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

export default function RoleBasedSection() {
  const [activeRole, setActiveRole] = useState(null);

  return (
    <section id="roles" className="pt-16 pb-10 text-[#20264A] relative overflow-hidden">
      <div className="absolute top-0 right-0 w-full h-full opacity-20 pointer-events-none">
        <div className="absolute top-0 left-0 w-[900px] h-[900px] bg-[#5145E5]/30 rounded-full blur-[180px] -translate-x-1/2 -translate-y-1/2" />
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
          <motion.div {...fadeIn}>
            <span className="text-[10px] font-black text-[#5145E5] uppercase tracking-[0.4em] mb-6 inline-block">Experience-Centric Design</span>
            <h2 className="text-4xl lg:text-7xl font-black tracking-tighter leading-none mb-10 text-[#20264A]">
              Unified Experience, <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5145E5] to-[#2639C8]">Dedicated Portals.</span>
            </h2>
            <p className="text-xl text-[#47507A] font-medium mb-12 leading-relaxed">
              We've engineered specialized high-fidelity interfaces for every role in your organization, ensuring maximum efficiency and minimal learning curve.
            </p>
            <div className="space-y-6">
              {[
                { role: 'Employee', action: 'Geo check-in with photo proof, docs & leaves' },
                { role: 'Manager', action: 'Approve leave, review location attendance & KPI' },
                { role: 'HR Manager', action: 'Manage onboarding, exits & workforce approvals' },
                { role: 'Admin', action: 'Locations, custom fields, docs & full oversight' },
              ].map((item, i) => (
                <div
                  key={i}
                  onClick={() => setActiveRole(item)}
                  className="p-5 rounded-2xl bg-white/70 backdrop-blur-xl border border-white/85 shadow-[0_12px_32px_-12px_rgba(38,57,200,0.12)] flex items-center gap-6 group hover:border-[#5145E5]/45 hover:bg-white/90 hover:shadow-[0_18px_40px_-12px_rgba(81,69,229,0.22)] transition-all cursor-pointer"
                >
                  <div className="w-2.5 h-2.5 bg-[#5145E5] rounded-full group-hover:scale-125 transition-transform" />
                  <div className="flex-1">
                    <span className="text-lg font-black tracking-tight text-[#20264A] group-hover:text-[#5145E5] transition-colors">{item.role}</span>
                    <p className="text-xs text-[#5C648D] font-bold uppercase tracking-widest mt-1">{item.action}</p>
                  </div>
                  <ArrowRight size={20} className="text-[#5C648D] group-hover:text-[#5145E5] group-hover:translate-x-1 transition-all" />
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            {...fadeIn}
            transition={{ delay: 0.3 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-6"
          >
            {[
              { title: 'Locations & Sites', img: 'https://images.unsplash.com/photo-1549923746-c502d488b3ea?q=80&w=2671' },
              { title: 'Manager Suite', img: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?q=80&w=2670' },
              { title: 'Employee Hub', img: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?q=80&w=2671' },
              { title: 'Admin Control', img: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=2670' },
            ].map((card, i) => (
              <div key={i} className={cn("relative group rounded-[2.5rem] overflow-hidden aspect-[4/5]", i % 2 !== 0 ? "sm:mt-12" : "")}>
                <img src={card.img} alt={card.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute bottom-0 left-0 p-8">
                  <p className="text-xs font-black uppercase tracking-widest text-primary-300 mb-2">Role Experience</p>
                  <h4 className="text-2xl font-black tracking-tight text-white drop-shadow-lg">{card.title}</h4>
                </div>
              </div>
            ))}
          </motion.div>
        </div>
        {activeRole && (
          <AnimatePresence>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm"
              onClick={() => setActiveRole(null)}
            >
              <div
                className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8 relative border border-slate-100"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setActiveRole(null)}
                  className="absolute top-6 right-6 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all"
                >
                  <X size={20} />
                </button>
                <h3 className="text-2xl font-black text-slate-900 mb-2">{activeRole.role}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{activeRole.action}</p>
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </section>
  );
}
