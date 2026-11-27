import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, 
  X, 
  Briefcase, 
  DollarSign, 
  CheckCircle2, 
  Plus, 
  Check, 
  Trash2, 
  Sparkles,
  Layers,
  Users
} from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { cn } from '../../../utils/cn';

const DEFAULT_ELIGIBILITIES = [
  'All Employees',
  'Full-time Only',
  'Part-time Employees',
  'Senior Management',
  'Contractors & Freelancers',
  'Interns & Trainees',
  'Executive Leadership',
  'Remote / WFH Staff',
  'Probationary Employees'
];

const DEFAULT_CATEGORIES = [
  'Insurance',
  'Wellness',
  'Retirement',
  'Allowance',
  'Reimbursement',
  'Education & Learning',
  'Commuter & Travel',
  'Family Support'
];

const BenefitPlanModal = ({ isOpen, onClose, planToEdit }) => {
  const { addBenefit, updateBenefit, showToast, benefits = [] } = useAdmin();

  // Custom eligibility categories stored in localStorage for persistence
  const [customEligibilities, setCustomEligibilities] = useState(() => {
    try {
      const saved = localStorage.getItem('hcm_benefit_custom_eligibilities');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isAddingCustomElig, setIsAddingCustomElig] = useState(false);
  const [newCustomEligText, setNewCustomEligText] = useState('');

  // Custom benefit categories stored in localStorage
  const [customCategories, setCustomCategories] = useState(() => {
    try {
      const saved = localStorage.getItem('hcm_benefit_custom_categories');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isAddingCustomCat, setIsAddingCustomCat] = useState(false);
  const [newCustomCatText, setNewCustomCatText] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    category: 'Insurance',
    provider: '',
    eligibility: 'All Employees',
    contribution: '',
    empContribution: '',
    autoEnroll: false,
    status: 'Active'
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  // Sync state on planToEdit or open
  useEffect(() => {
    if (planToEdit) {
      setFormData({
        name: planToEdit.name || '',
        category: planToEdit.category || 'Insurance',
        provider: planToEdit.provider || '',
        eligibility: planToEdit.eligibility || 'All Employees',
        contribution: planToEdit.contribution || '',
        empContribution: planToEdit.empContribution || '',
        autoEnroll: Boolean(planToEdit.autoEnroll),
        status: planToEdit.status || 'Active'
      });
    } else {
      setFormData({
        name: '',
        category: 'Insurance',
        provider: '',
        eligibility: 'All Employees',
        contribution: '',
        empContribution: '',
        autoEnroll: false,
        status: 'Active'
      });
    }
    setIsAddingCustomElig(false);
    setIsAddingCustomCat(false);
    setNewCustomEligText('');
    setNewCustomCatText('');
    setErrors({});
  }, [planToEdit, isOpen]);

  // Combined eligibilities: defaults + saved custom + values from existing plans
  const allEligibilities = useMemo(() => {
    const fromPlans = (benefits || []).map(b => b.eligibility).filter(Boolean);
    const set = new Set([...DEFAULT_ELIGIBILITIES, ...customEligibilities, ...fromPlans]);
    if (formData.eligibility && formData.eligibility.trim()) {
      set.add(formData.eligibility.trim());
    }
    return Array.from(set);
  }, [customEligibilities, benefits, formData.eligibility]);

  // Combined categories: defaults + saved custom + values from existing plans
  const allCategories = useMemo(() => {
    const fromPlans = (benefits || []).map(b => b.category).filter(Boolean);
    const set = new Set([...DEFAULT_CATEGORIES, ...customCategories, ...fromPlans]);
    if (formData.category && formData.category.trim()) {
      set.add(formData.category.trim());
    }
    return Array.from(set);
  }, [customCategories, benefits, formData.category]);

  if (!isOpen) return null;

  // Add custom eligibility
  const handleAddCustomEligibility = (e) => {
    if (e) e.preventDefault();
    const trimmed = newCustomEligText.trim();
    if (!trimmed) return;

    if (!customEligibilities.includes(trimmed) && !DEFAULT_ELIGIBILITIES.includes(trimmed)) {
      const updated = [...customEligibilities, trimmed];
      setCustomEligibilities(updated);
      try {
        localStorage.setItem('hcm_benefit_custom_eligibilities', JSON.stringify(updated));
      } catch (err) {
        console.error('Failed to save custom eligibility', err);
      }
    }

    setFormData(prev => ({ ...prev, eligibility: trimmed }));
    setNewCustomEligText('');
    setIsAddingCustomElig(false);
    showToast(`Eligibility category "${trimmed}" added and selected!`, 'success');
  };

  // Remove custom eligibility
  const handleRemoveCustomEligibility = (itemToRemove, e) => {
    if (e) e.stopPropagation();
    const updated = customEligibilities.filter(c => c !== itemToRemove);
    setCustomEligibilities(updated);
    try {
      localStorage.setItem('hcm_benefit_custom_eligibilities', JSON.stringify(updated));
    } catch {}
    if (formData.eligibility === itemToRemove) {
      setFormData(prev => ({ ...prev, eligibility: 'All Employees' }));
    }
    showToast(`Removed custom category "${itemToRemove}"`, 'info');
  };

  // Add custom benefit category
  const handleAddCustomCategory = (e) => {
    if (e) e.preventDefault();
    const trimmed = newCustomCatText.trim();
    if (!trimmed) return;

    if (!customCategories.includes(trimmed) && !DEFAULT_CATEGORIES.includes(trimmed)) {
      const updated = [...customCategories, trimmed];
      setCustomCategories(updated);
      try {
        localStorage.setItem('hcm_benefit_custom_categories', JSON.stringify(updated));
      } catch (err) {
        console.error('Failed to save custom category', err);
      }
    }

    setFormData(prev => ({ ...prev, category: trimmed }));
    setNewCustomCatText('');
    setIsAddingCustomCat(false);
    showToast(`Benefit category "${trimmed}" added and selected!`, 'success');
  };

  const validate = () => {
    const errs = {};
    if (!formData.name || !formData.name.trim()) {
      errs.name = 'Benefit plan name is required.';
    }
    if (!formData.provider || !formData.provider.trim()) {
      errs.provider = 'Service provider is required.';
    }
    if (!formData.contribution || !formData.contribution.trim()) {
      errs.contribution = 'Employer contribution amount is required.';
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      if (planToEdit?.id) {
        await updateBenefit(planToEdit.id, formData);
        showToast('Benefit plan updated successfully', 'success');
      } else {
        await addBenefit(formData);
        showToast('Benefit plan created successfully', 'success');
      }
      onClose();
    } catch (e) {
      console.error('Error saving benefit plan:', e);
      showToast(e.response?.data?.message || 'Error saving benefit plan', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 text-left">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="bg-white dark:bg-slate-900 rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl border border-slate-200 dark:border-slate-800"
        >
          {/* Header */}
          <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/60 dark:bg-slate-800/40">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-100 dark:border-rose-800/60 shadow-xs">
                <Heart size={20} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                  {planToEdit?.id ? 'Edit Benefit Plan' : 'Create Benefit Plan'}
                </h2>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Configure corporate perks, coverage rules, and contribution allocations
                </p>
              </div>
            </div>
            <button 
              type="button"
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X size={20} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 form-label">
                Plan Name *
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="e.g. Comprehensive Health & Dental, Gym Stipend"
                className={cn("input-field w-full", errors.name && "border-rose-500")}
              />
              {errors.name && <p className="text-[11px] font-semibold text-rose-500 mt-1">{errors.name}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Category Field with Custom Addition */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider form-label flex items-center gap-1.5">
                    <Layers size={13} className="text-indigo-500" />
                    <span>Category *</span>
                  </label>
                  {!isAddingCustomCat ? (
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingCustomCat(true);
                        setNewCustomCatText('');
                      }}
                      className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline flex items-center gap-0.5 cursor-pointer transition-colors"
                      title="Add a custom benefit category"
                    >
                      <Plus size={12} />
                      <span>+ Custom</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomCat(false)}
                      className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                {!isAddingCustomCat ? (
                  <select
                    value={formData.category}
                    onChange={(e) => {
                      if (e.target.value === '__ADD_NEW_CAT__') {
                        setIsAddingCustomCat(true);
                        setNewCustomCatText('');
                      } else {
                        setFormData({ ...formData, category: e.target.value });
                      }
                    }}
                    className="select-field w-full cursor-pointer text-xs font-semibold"
                  >
                    <optgroup label="Standard Categories">
                      {DEFAULT_CATEGORIES.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </optgroup>
                    {customCategories.length > 0 && (
                      <optgroup label="Custom Added Categories">
                        {customCategories.map(cat => (
                          <option key={cat} value={cat}>★ {cat}</option>
                        ))}
                      </optgroup>
                    )}
                    {allCategories.filter(c => !DEFAULT_CATEGORIES.includes(c) && !customCategories.includes(c)).length > 0 && (
                      <optgroup label="Other Categories">
                        {allCategories.filter(c => !DEFAULT_CATEGORIES.includes(c) && !customCategories.includes(c)).map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </optgroup>
                    )}
                    <option value="__ADD_NEW_CAT__" className="font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50">
                      ➕ + Add Custom Category...
                    </option>
                  </select>
                ) : (
                  <div className="flex items-center gap-1.5 animate-fadeIn">
                    <input
                      type="text"
                      autoFocus
                      placeholder="e.g. Mental Health, Stock Options..."
                      value={newCustomCatText}
                      onChange={(e) => setNewCustomCatText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomCategory();
                        } else if (e.key === 'Escape') {
                          setIsAddingCustomCat(false);
                        }
                      }}
                      className="input-field text-xs h-9 flex-1 py-1 px-3 border-indigo-300 dark:border-indigo-600 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomCategory}
                      disabled={!newCustomCatText.trim()}
                      className="h-9 px-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Check size={14} />
                      <span>Add</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomCat(false)}
                      className="h-9 px-2 text-slate-400 hover:text-slate-600 rounded-xl text-xs cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
              </div>

              {/* Eligible For Field with Dynamic Custom Additions */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider form-label flex items-center gap-1.5">
                    <Users size={13} className="text-indigo-500" />
                    <span>Eligible For *</span>
                  </label>
                  {!isAddingCustomElig ? (
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingCustomElig(true);
                        setNewCustomEligText('');
                      }}
                      className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 hover:underline flex items-center gap-0.5 cursor-pointer transition-colors"
                      title="Add a custom eligibility category"
                    >
                      <Plus size={12} />
                      <span>+ Add Custom</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomElig(false)}
                      className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      Cancel
                    </button>
                  )}
                </div>

                {!isAddingCustomElig ? (
                  <div className="relative">
                    <select
                      value={formData.eligibility}
                      onChange={(e) => {
                        if (e.target.value === '__ADD_NEW__') {
                          setIsAddingCustomElig(true);
                          setNewCustomEligText('');
                        } else {
                          setFormData({ ...formData, eligibility: e.target.value });
                        }
                      }}
                      className={cn(
                        "select-field w-full cursor-pointer text-xs font-semibold",
                        customEligibilities.includes(formData.eligibility) ? "pr-9" : ""
                      )}
                    >
                      <optgroup label="Standard Categories">
                        {DEFAULT_ELIGIBILITIES.map(item => (
                          <option key={item} value={item}>{item}</option>
                        ))}
                      </optgroup>

                      {customEligibilities.length > 0 && (
                        <optgroup label="Custom Added Categories">
                          {customEligibilities.map(item => (
                            <option key={item} value={item}>★ {item}</option>
                          ))}
                        </optgroup>
                      )}

                      {/* Any existing from database plans */}
                      {allEligibilities.filter(x => !DEFAULT_ELIGIBILITIES.includes(x) && !customEligibilities.includes(x)).length > 0 && (
                        <optgroup label="Other Existing Groups">
                          {allEligibilities.filter(x => !DEFAULT_ELIGIBILITIES.includes(x) && !customEligibilities.includes(x)).map(item => (
                            <option key={item} value={item}>{item}</option>
                          ))}
                        </optgroup>
                      )}

                      <option value="__ADD_NEW__" className="font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/50">
                        ➕ + Add Custom Category...
                      </option>
                    </select>

                    {/* Delete icon if selected is custom user category */}
                    {customEligibilities.includes(formData.eligibility) && (
                      <button
                        type="button"
                        onClick={(e) => handleRemoveCustomEligibility(formData.eligibility, e)}
                        className="absolute right-7 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Delete this custom category"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 animate-fadeIn">
                    <input
                      type="text"
                      autoFocus
                      placeholder="e.g. Shift Workers, Sales Team, Level 3..."
                      value={newCustomEligText}
                      onChange={(e) => setNewCustomEligText(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleAddCustomEligibility();
                        } else if (e.key === 'Escape') {
                          setIsAddingCustomElig(false);
                        }
                      }}
                      className="input-field text-xs h-9 flex-1 py-1 px-3 border-indigo-300 dark:border-indigo-600 focus:ring-indigo-500"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomEligibility}
                      disabled={!newCustomEligText.trim()}
                      className="h-9 px-3 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 shrink-0 cursor-pointer"
                    >
                      <Check size={14} />
                      <span>Add</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAddingCustomElig(false)}
                      className="h-9 px-2 text-slate-400 hover:text-slate-600 rounded-xl text-xs cursor-pointer"
                    >
                      <X size={15} />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 form-label">
                Service Provider *
              </label>
              <input
                type="text"
                required
                value={formData.provider}
                onChange={(e) => setFormData({ ...formData, provider: e.target.value })}
                placeholder="e.g. MetLife International, Vanguard, Company Direct"
                className={cn("input-field w-full", errors.provider && "border-rose-500")}
              />
              {errors.provider && <p className="text-[11px] font-semibold text-rose-500 mt-1">{errors.provider}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 form-label">
                  Employer Contribution *
                </label>
                <input
                  type="text"
                  required
                  value={formData.contribution}
                  onChange={(e) => setFormData({ ...formData, contribution: e.target.value })}
                  placeholder="e.g. $450/mo or 5% Match"
                  className={cn("input-field w-full", errors.contribution && "border-rose-500")}
                />
                {errors.contribution && <p className="text-[11px] font-semibold text-rose-500 mt-1">{errors.contribution}</p>}
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5 form-label">
                  Employee Share
                </label>
                <input
                  type="text"
                  value={formData.empContribution}
                  onChange={(e) => setFormData({ ...formData, empContribution: e.target.value })}
                  placeholder="e.g. $50/mo or $0.00"
                  className="input-field w-full"
                />
              </div>
            </div>

            <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700 cursor-pointer select-none form-label">
              <input
                type="checkbox"
                checked={formData.autoEnroll}
                onChange={(e) => setFormData({ ...formData, autoEnroll: e.target.checked })}
                className="checkbox rounded"
              />
              <div className="text-left">
                <p className="text-xs font-bold text-slate-900 dark:text-white">Auto-Enrolment On Hiring</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">Automatically enroll new eligible hires into this plan during onboarding.</p>
              </div>
            </label>

            {/* Footer Buttons */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-3">
              <button type="button" onClick={onClose} className="btn-secondary cursor-pointer">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="btn-primary cursor-pointer">
                {isSubmitting ? 'Saving...' : (planToEdit?.id ? 'Update Plan' : 'Create Plan')}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default BenefitPlanModal;
