import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, ShieldCheck, Activity, Bot, MapPin, Camera } from 'lucide-react';
import heroPeoplesiteImg from '../../assets/hero-peoplesite.jpg';

export default function HeroSection() {
  const navigate = useNavigate();

  return (
    <section id="home" className="relative min-h-screen lg:h-screen flex items-center pt-28 lg:pt-24 pb-8 overflow-hidden">
      {/* Pastel Lavender-Blue Ambient Glows & Subtle 3D Spheres */}
      <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-[760px] h-[760px] bg-[#A8C9FF]/35 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 translate-y-1/4 -translate-x-1/4 w-[620px] h-[620px] bg-[#5145E5]/15 rounded-full blur-[110px] pointer-events-none" />
      <div
        className="hidden md:block absolute top-28 right-12 w-14 h-14 rounded-full opacity-75 pointer-events-none"
        style={{
          background: 'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #A8C9FF 22%, #5E6AF4 62%, #2639C8 100%)',
          boxShadow: '0 16px 32px -10px rgba(38, 57, 200, 0.32)',
        }}
      />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2 lg:mt-4 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="space-y-6"
          >
            <div className="inline-flex items-center gap-3 px-4 py-1.5 bg-white/75 backdrop-blur-md text-[#5145E5] rounded-full text-xs font-black uppercase tracking-[0.2em] shadow-sm border border-white/85">
              <Sparkles size={14} fill="currentColor" />
              <span>Next-Gen Workforce OS</span>
            </div>
            <h1 className="text-4xl lg:text-5xl xl:text-6xl font-black text-[#20264A] tracking-tighter leading-[1.05]">
              Manage Distributed <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#5145E5] to-[#2639C8]">Workforce</span> &amp; Site Attendance
            </h1>
            <p className="text-base lg:text-lg text-[#47507A] font-medium leading-relaxed max-w-xl">
              Assign employees across scattered client locations, store verified documents with custom fields, and track GPS geo-tagged &amp; photo-proof attendance in one unified platform.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
              <button
                onClick={() => navigate('/login')}
                className="w-full sm:w-auto px-8 py-4 bg-gradient-to-r from-[#5B4DF0] via-[#5145E5] to-[#2639C8] text-white rounded-2xl font-black text-sm hover:brightness-110 transition-all shadow-[0_14px_30px_-8px_rgba(81,69,229,0.48)] flex items-center justify-center gap-3 active:scale-95 cursor-pointer"
              >
                Get Started <ArrowRight size={18} />
              </button>
              <button
                onClick={() => navigate('/book-demo')}
                className="w-full sm:w-auto px-8 py-4 bg-white/75 backdrop-blur-md text-[#20264A] border border-white/85 rounded-2xl font-bold text-sm hover:bg-white/95 transition-all shadow-[0_8px_24px_-8px_rgba(38,57,200,0.16)] flex items-center justify-center active:scale-95 cursor-pointer"
              >
                Book Demo
              </button>
            </div>
            <div className="flex items-center gap-6 pt-6 border-t border-white/70 flex-wrap">
              <div className="flex items-center gap-2">
                <ShieldCheck size={18} className="text-[#5145E5]" />
                <span className="text-[10px] font-bold text-[#47507A]">Enterprise Secure</span>
              </div>
              <div className="flex items-center gap-2">
                <Activity size={18} className="text-emerald-600" />
                <span className="text-[10px] font-black text-[#47507A]">99.9% Uptime</span>
              </div>
              <div className="flex items-center gap-2">
                <Bot size={18} className="text-[#2639C8]" />
                <span className="text-[10px] font-black text-[#47507A] uppercase tracking-widest">Smart Automation</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9, x: 30 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative"
          >
            <div className="bg-white/70 backdrop-blur-2xl rounded-[2.5rem] shadow-[0_28px_65px_-16px_rgba(38,57,200,0.22)] p-3 border border-white/85 relative z-10">
              <img
                src={heroPeoplesiteImg}
                alt="PeopleSite Workforce & Location Attendance Dashboard"
                className="rounded-[2rem] w-full object-cover aspect-[16/10]"
              />
            </div>
            {/* Floating Cards */}
            <motion.div
              animate={{ y: [0, -15, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -bottom-6 -left-6 bg-white/85 backdrop-blur-xl p-4 rounded-2xl shadow-[0_18px_40px_-10px_rgba(38,57,200,0.2)] border border-white z-20 hidden sm:block min-w-[215px]"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-[9px] font-black text-[#5C648D] uppercase tracking-widest">Geo Check-In Rate</p>
                  <p className="text-lg font-black text-[#20264A]">98.6%</p>
                </div>
              </div>
              <div className="w-full h-1.5 bg-[#E9E4FF] rounded-full overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: '92%' }} className="h-full bg-emerald-500 rounded-full" />
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 15, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute -top-6 -right-6 bg-[#20264A]/95 backdrop-blur-xl text-white p-4 rounded-2xl shadow-[0_18px_40px_-10px_rgba(32,38,74,0.45)] border border-white/20 z-20 hidden sm:block min-w-[220px]"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#5B4DF0] to-[#2639C8] flex items-center justify-center text-white">
                  <Camera size={15} />
                </div>
                <span className="text-[10px] font-bold text-white tracking-tight">GPS &amp; Photo Proof Active</span>
              </div>
              <div className="space-y-2">
                {[1, 2].map(i => (
                  <div key={i}>
                    <div className="h-1 w-full bg-white/15 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: i === 1 ? '94%' : '82%' }} className="h-full bg-[#A8C9FF] rounded-full" />
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
