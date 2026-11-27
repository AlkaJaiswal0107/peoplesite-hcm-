import React from 'react';
import { motion } from 'framer-motion';
import { Clock, TrendingDown, Users } from 'lucide-react';

export default function RoiMetrics() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-[10px] font-black text-[#5145E5] uppercase tracking-[0.4em] inline-block">Measurable Impact</span>
          <h2 className="text-4xl lg:text-5xl font-black text-[#20264A] tracking-tighter">
            Real results. Real fast.
          </h2>
          <p className="text-lg text-[#47507A] font-medium">
            See the immediate business value of consolidating your HCM processes into a single, intelligent platform.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {[
            {
              title: "Time Saved",
              value: "15 hrs",
              subtitle: "per week per HR admin",
              desc: "Automated workflows and self-service portals drastically reduce manual administrative tasks.",
              icon: Clock,
              color: "text-emerald-600",
              bg: "bg-emerald-50"
            },
            {
              title: "Onboarding Time",
              value: "-40%",
              subtitle: "reduction in time-to-productivity",
              desc: "Smart onboarding flows ensure new hires are equipped and ready to contribute faster.",
              icon: TrendingDown,
              color: "text-[#5145E5]",
              bg: "bg-[#EDE9FF]"
            },
            {
              title: "Retention Rate",
              value: "+22%",
              subtitle: "increase in employee retention",
              desc: "Better engagement, clear performance tracking, and AI-driven attrition prediction.",
              icon: Users,
              color: "text-[#2639C8]",
              bg: "bg-[#DCEBFF]"
            }
          ].map((metric, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: idx * 0.2 }}
              className="bg-white/70 backdrop-blur-xl rounded-3xl p-8 border border-white/85 shadow-[0_18px_45px_-14px_rgba(38,57,200,0.12)] hover:shadow-[0_24px_55px_-14px_rgba(81,69,229,0.2)] transition-all flex flex-col justify-between"
            >
              <div className={`w-14 h-14 rounded-2xl ${metric.bg} flex items-center justify-center mb-6`}>
                <metric.icon size={28} className={metric.color} />
              </div>
              <p className="text-sm font-black text-[#5C648D] uppercase tracking-widest mb-1">{metric.title}</p>
              <h3 className="text-5xl font-black text-[#20264A] tracking-tighter mb-2">{metric.value}</h3>
              <p className="text-sm font-bold text-[#47507A] mb-6">{metric.subtitle}</p>
              <p className="text-sm text-[#5C648D] font-medium leading-relaxed border-t border-[#5145E5]/10 pt-6 mt-auto">
                {metric.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
