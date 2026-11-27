import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Lock, FileKey, CheckCircle } from 'lucide-react';

const fadeIn = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 }
};

export default function SecurityCompliance() {
  return (
    <section
      className="pt-20 pb-20 text-white overflow-hidden relative"
      style={{ background: 'linear-gradient(135deg, #20264A 0%, #2639C8 55%, #5145E5 100%)' }}
    >
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#A8C9FF] rounded-full blur-[160px] opacity-25 pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-400 rounded-full blur-[160px] opacity-15 pointer-events-none" />
      
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div {...fadeIn}>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-white/15 backdrop-blur-md rounded-full mb-6 border border-white/25">
              <ShieldCheck size={14} className="text-emerald-300" />
              <span className="text-[10px] font-bold text-white/90 uppercase tracking-widest">Enterprise Security</span>
            </div>
            <h2 className="text-4xl lg:text-5xl font-black text-white tracking-tighter mb-6 leading-tight">
              Bank-grade security. <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#A8C9FF] to-emerald-300">Zero compromises.</span>
            </h2>
            <p className="text-lg text-[#DCEBFF]/85 font-medium mb-10 max-w-xl">
              We employ military-grade encryption, automated threat detection, and stringent access controls to ensure your workforce data remains strictly confidential and compliant.
            </p>
            
            <div className="space-y-6">
              {[
                { icon: Lock, title: "End-to-End Encryption", desc: "All data is encrypted at rest (AES-256) and in transit (TLS 1.3)." },
                { icon: FileKey, title: "Role-Based Access Control (RBAC)", desc: "Granular permissions ensure employees only see what they need to see." },
                { icon: CheckCircle, title: "Continuous Auditing", desc: "Automated compliance checks and immutable audit logs for every action." }
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-4">
                  <div className="p-3 bg-white/15 backdrop-blur-md border border-white/20 text-emerald-300 rounded-xl mt-1 shrink-0">
                    <item.icon size={20} />
                  </div>
                  <div>
                    <h4 className="text-base font-bold text-white mb-1">{item.title}</h4>
                    <p className="text-sm text-[#DCEBFF]/75">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-6"
          >
            {[
              { title: "SOC 2 Type II", desc: "Certified secure infrastructure" },
              { title: "GDPR Ready", desc: "Full EU data privacy compliance" },
              { title: "ISO 27001", desc: "Information security management" },
              { title: "HIPAA", desc: "Healthcare data protection" }
            ].map((badge, idx) => (
              <div key={idx} className="p-8 rounded-3xl bg-white/10 border border-white/20 backdrop-blur-xl hover:bg-white/15 hover:border-white/35 transition-all shadow-[0_18px_40px_-14px_rgba(12,18,56,0.35)]">
                <div className="w-12 h-12 bg-white/15 border border-white/20 rounded-2xl flex items-center justify-center mb-4 text-emerald-300">
                  <ShieldCheck size={24} />
                </div>
                <h4 className="text-lg font-black text-white tracking-tight mb-2">{badge.title}</h4>
                <p className="text-xs text-[#DCEBFF]/75 font-medium">{badge.desc}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
