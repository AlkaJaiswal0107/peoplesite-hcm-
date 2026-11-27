import React from 'react';
import { motion } from 'framer-motion';
import { Workflow, AppWindow, Database, MessagesSquare, LayoutGrid } from 'lucide-react';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

export default function Integrations() {
  const integrations = [
    { name: "Slack", icon: MessagesSquare, color: "text-purple-600", bg: "bg-purple-50" },
    { name: "Google Workspace", icon: LayoutGrid, color: "text-blue-600", bg: "bg-blue-50" },
    { name: "Microsoft Teams", icon: AppWindow, color: "text-indigo-600", bg: "bg-indigo-50" },
    { name: "Salesforce", icon: Database, color: "text-cyan-600", bg: "bg-cyan-50" },
    { name: "Workday ERP", icon: Workflow, color: "text-orange-600", bg: "bg-orange-50" }
  ];

  return (
    <section className="pt-20 pb-20 bg-white/35 backdrop-blur-md border-y border-white/70 relative overflow-hidden">
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <span className="text-[10px] font-black text-[#5145E5] uppercase tracking-[0.4em] inline-block">Ecosystem Connectivity</span>
          <h2 className="text-4xl lg:text-5xl font-black text-[#20264A] tracking-tighter">
            Plays perfectly with your <br /> existing tech stack.
          </h2>
          <p className="text-lg text-[#47507A] font-medium">
            Over 100+ native integrations. Connect your favorite tools in one click and build automated workflows across your entire organization.
          </p>
        </div>

        <div className="relative max-w-4xl mx-auto">
          {/* Connecting lines graphic (CSS only) */}
          <div className="absolute top-1/2 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-[#5145E5]/25 to-transparent -translate-y-1/2 hidden md:block" />
          
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6">
            {integrations.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                className="flex flex-col items-center justify-center p-6 bg-white/75 backdrop-blur-xl rounded-3xl border border-white/85 shadow-[0_14px_35px_-12px_rgba(38,57,200,0.12)] hover:shadow-[0_20px_45px_-12px_rgba(81,69,229,0.22)] transition-all group relative z-10 text-center"
              >
                <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-[2rem] ${item.bg} flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-xl transition-all duration-300 border border-white/80`}>
                  <item.icon size={36} className={`${item.color} group-hover:scale-110 transition-transform`} />
                </div>
                <span className="text-sm font-bold text-[#20264A] tracking-tight">{item.name}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
