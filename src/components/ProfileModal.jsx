"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useLumora } from "@/context/LumoraContext";
import { X, User, Award, BookOpen, Clock, Quote, Edit3, Check, Sparkles, Compass, Upload } from "lucide-react";

export default function ProfileModal() {
  const { profile, updateProfile, activeOverlay, closeOverlay } = useLumora();
  const isOpen = activeOverlay === "profile";

  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ ...profile });
  const fileInputRef = useRef(null);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, avatar: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    updateProfile(formData);
    setIsEditing(false);
  };

  const progressPercent = Math.min(100, Math.round((profile.booksRead / profile.readingGoal) * 100));

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeOverlay}
            className="fixed inset-0 z-[120] bg-black/40 backdrop-blur-sm flex items-center justify-center p-4 md:p-6"
          />

          {/* Modal Container */}
          <div className="fixed inset-0 z-[130] pointer-events-none flex items-center justify-center p-4">
              <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 15 }}
              transition={{ type: "spring", damping: 28, stiffness: 300 }}
              className="pointer-events-auto w-full max-w-2xl bg-[#FAFAF8] text-near-black rounded-3xl shadow-[0_25px_70px_rgba(0,0,0,0.4)] border border-near-black/10 overflow-hidden flex flex-col max-h-[90vh] relative"
            >
              {/* Header Banner */}
              <div className="relative bg-near-black text-ivory p-6 md:p-10 flex items-end justify-between min-h-[180px] overflow-hidden">
                <div className="absolute inset-0 z-0">
                  <img 
                    src="https://images.unsplash.com/photo-1481627834876-b7833e8f5570?q=80&w=1000&auto=format&fit=crop" 
                    alt="Library" 
                    className="w-full h-full object-cover opacity-30"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                </div>
                
                <div className="relative z-10 flex items-end gap-5 w-full">
                  <div 
                    className={`relative group ${isEditing ? 'cursor-pointer' : ''}`}
                    onClick={() => isEditing && fileInputRef.current?.click()}
                  >
                    <img
                      src={isEditing ? formData.avatar : profile.avatar}
                      alt={profile.name}
                      className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-2 border-white/20 shadow-xl"
                    />
                    
                    {isEditing && (
                      <div className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm">
                        <Upload size={24} className="text-white" />
                      </div>
                    )}

                    {!isEditing && (
                      <div className="absolute -bottom-1 -right-1 bg-amber-400 text-near-black rounded-full p-1.5 shadow-lg">
                        <Award size={14} strokeWidth={2.5} />
                      </div>
                    )}
                    
                    <input 
                      type="file" 
                      ref={fileInputRef} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={handleImageChange} 
                    />
                  </div>

                  <div className="flex-1 pb-1">
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-white/90 text-[10px] uppercase font-sans tracking-[0.2em] mb-2 border border-white/10">
                      <Sparkles size={10} />
                      {profile.tier}
                    </div>
                    <h2 className="font-serif text-3xl md:text-4xl font-light text-white tracking-wide">
                      {profile.name}
                    </h2>
                    <p className="font-sans text-xs text-white/60 tracking-widest mt-1">
                      {profile.handle} <span className="mx-2 opacity-30">|</span> ID: {profile.membershipId}
                    </p>
                  </div>
                </div>

                <div className="absolute top-6 right-6 z-10 flex items-center gap-3">
                  <button
                    onClick={() => {
                      setFormData({ ...profile });
                      setIsEditing(!isEditing);
                    }}
                    className="px-4 py-2 rounded-full border border-white/20 text-[10px] font-sans uppercase tracking-widest text-white hover:bg-white/10 backdrop-blur-md transition-all flex items-center gap-2"
                  >
                    <Edit3 size={12} />
                    <span>{isEditing ? "Cancel" : "Edit"}</span>
                  </button>

                  <button
                    onClick={closeOverlay}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Body */}
              <div 
                data-lenis-prevent
                className="flex-1 overflow-y-auto overscroll-contain p-6 md:p-8 space-y-8"
              >
                {isEditing ? (
                  <motion.form 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    onSubmit={handleSave} 
                    className="space-y-6"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="block text-[10px] font-sans uppercase tracking-[0.2em] text-near-black/50">
                          Curator Name
                        </label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-near-black/10 bg-white shadow-sm text-sm font-sans focus:outline-none focus:ring-1 focus:ring-near-black transition-all"
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-[10px] font-sans uppercase tracking-[0.2em] text-near-black/50">
                          Curator Handle
                        </label>
                        <input
                          type="text"
                          value={formData.handle}
                          onChange={(e) => setFormData({ ...formData, handle: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-near-black/10 bg-white shadow-sm text-sm font-sans focus:outline-none focus:ring-1 focus:ring-near-black transition-all"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="block text-[10px] font-sans uppercase tracking-[0.2em] text-near-black/50">
                        Biographical Statement
                      </label>
                      <textarea
                        rows={3}
                        value={formData.bio}
                        onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                        className="w-full px-4 py-3 rounded-xl border border-near-black/10 bg-white shadow-sm text-sm font-sans focus:outline-none focus:ring-1 focus:ring-near-black resize-none transition-all"
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="block text-[10px] font-sans uppercase tracking-[0.2em] text-near-black/50">
                          Annual Goal (Titles)
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={200}
                          value={formData.readingGoal}
                          onChange={(e) => setFormData({ ...formData, readingGoal: Number(e.target.value) })}
                          className="w-full px-4 py-3 rounded-xl border border-near-black/10 bg-white shadow-sm text-sm font-sans focus:outline-none focus:ring-1 focus:ring-near-black transition-all"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-[10px] font-sans uppercase tracking-[0.2em] text-near-black/50">
                          Signature Genre
                        </label>
                        <input
                          type="text"
                          value={formData.favoriteGenre}
                          onChange={(e) => setFormData({ ...formData, favoriteGenre: e.target.value })}
                          className="w-full px-4 py-3 rounded-xl border border-near-black/10 bg-white shadow-sm text-sm font-sans focus:outline-none focus:ring-1 focus:ring-near-black transition-all"
                        />
                      </div>
                    </div>

                    <div className="pt-4 flex justify-end gap-3">
                      <button
                        type="button"
                        onClick={() => setIsEditing(false)}
                        className="px-6 py-3 rounded-full border border-near-black/10 text-xs font-sans uppercase tracking-widest hover:bg-near-black/5 transition-colors"
                      >
                        Discard
                      </button>
                      <button
                        type="submit"
                        className="px-6 py-3 rounded-full bg-near-black text-ivory text-xs font-sans uppercase tracking-widest hover:bg-black transition-all shadow-lg flex items-center gap-2"
                      >
                        <Check size={14} />
                        Save Changes
                      </button>
                    </div>
                  </motion.form>
                ) : (
                  <motion.div 
                    initial="hidden"
                    animate="visible"
                    variants={{
                      hidden: { opacity: 0 },
                      visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
                    }}
                    className="space-y-8"
                  >
                    {/* Bio */}
                    <motion.div 
                      variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                      className="p-6 rounded-2xl bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-near-black/5 relative overflow-hidden"
                    >
                      <div className="absolute top-0 right-0 p-4 opacity-5">
                        <Quote size={80} />
                      </div>
                      <span className="text-[10px] font-sans uppercase tracking-[0.25em] text-near-black/40 block mb-3 relative z-10">
                        Reader Aesthetic
                      </span>
                      <p className="font-serif italic text-lg md:text-xl text-near-black/80 leading-relaxed relative z-10">
                        "{profile.bio}"
                      </p>
                    </motion.div>

                    {/* Stats Grid */}
                    <motion.div 
                      variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                      className="grid grid-cols-3 gap-4"
                    >
                      {[
                        { icon: BookOpen, val: profile.booksRead, label: "Titles Completed" },
                        { icon: Clock, val: `${profile.hoursImmersed}h`, label: "Time Immersed" },
                        { icon: Quote, val: profile.savedQuotes, label: "Annotated" }
                      ].map((stat, i) => (
                        <div key={i} className="p-5 rounded-2xl bg-white shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-near-black/5 text-center group hover:-translate-y-1 transition-transform duration-300">
                          <div className="w-10 h-10 rounded-full bg-near-black/[0.03] group-hover:bg-near-black/[0.06] transition-colors flex items-center justify-center mx-auto mb-3 text-near-black/70">
                            <stat.icon size={16} />
                          </div>
                          <div className="font-serif text-3xl font-light text-near-black">{stat.val}</div>
                          <div className="text-[9px] font-sans uppercase tracking-[0.2em] text-near-black/40 mt-1">
                            {stat.label}
                          </div>
                        </div>
                      ))}
                    </motion.div>

                    {/* Reading Goal Progress */}
                    <motion.div 
                      variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                      className="p-6 rounded-2xl bg-near-black text-white relative overflow-hidden shadow-lg"
                    >
                      <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-3xl -translate-y-10 translate-x-10" />
                      
                      <div className="relative z-10 space-y-4">
                        <div className="flex justify-between items-end">
                          <div>
                            <span className="text-[10px] font-sans uppercase tracking-[0.25em] text-white/50 block mb-1">
                              2026 Reading Milestone
                            </span>
                            <span className="font-serif text-2xl font-light">
                              {profile.booksRead} <span className="text-white/40 font-sans text-sm mx-1">/</span> {profile.readingGoal} Volumes
                            </span>
                          </div>
                          <span className="font-sans text-[10px] uppercase tracking-widest text-emerald-300 bg-emerald-900/30 px-3 py-1 rounded-full border border-emerald-800/30">
                            {progressPercent}% Complete
                          </span>
                        </div>

                        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${progressPercent}%` }}
                            transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                            className="h-full bg-white rounded-full relative"
                          >
                            <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/50 blur-[2px]" />
                          </motion.div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Preferences Bar */}
                    <motion.div 
                      variants={{ hidden: { opacity: 0, y: 10 }, visible: { opacity: 1, y: 0 } }}
                      className="grid grid-cols-2 gap-4"
                    >
                      <div className="p-4 rounded-xl bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-near-black/5 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-near-black/5 flex items-center justify-center text-near-black/60">
                          <Compass size={14} />
                        </div>
                        <div>
                          <span className="text-[9px] uppercase tracking-[0.2em] text-near-black/40 block mb-0.5">
                            Signature Domain
                          </span>
                          <div className="font-medium text-sm text-near-black font-serif">
                            {profile.favoriteGenre}
                          </div>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-white shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-near-black/5 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-near-black/5 flex items-center justify-center text-near-black/60">
                          <BookOpen size={14} />
                        </div>
                        <div>
                          <span className="text-[9px] uppercase tracking-[0.2em] text-near-black/40 block mb-0.5">
                            Collector Affinity
                          </span>
                          <div className="font-medium text-sm text-near-black font-serif">
                            {profile.preferredFormat}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  </motion.div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="p-5 border-t border-near-black/5 bg-white/80 backdrop-blur-md flex items-center justify-between">
                <span className="text-[10px] uppercase tracking-[0.2em] font-sans text-near-black/40">
                  Lumora Private Edition Society
                </span>
                <button
                  onClick={closeOverlay}
                  className="px-6 py-2 rounded-full bg-near-black text-ivory text-xs font-sans uppercase tracking-widest hover:bg-black transition-all shadow-md hover:shadow-xl hover:-translate-y-0.5"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
