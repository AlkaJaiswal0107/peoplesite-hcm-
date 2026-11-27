import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sliders, Plus, Trash2, CheckCircle2, RotateCcw } from 'lucide-react';
import { useAdmin } from '../../../context/AdminContext';
import { cn } from '../../../utils/cn';

const BUILTIN_FIELDS = [
  { key: 'name', label: 'Full Name', locked: true },
  { key: 'email', label: 'Email Address', locked: true },
  { key: 'empId', label: 'Employee ID', locked: true },
  { key: 'phone', label: 'Phone Number' },
  { key: 'designation', label: 'Designation / Title' },
  { key: 'department', label: 'Department' },
  { key: 'location', label: 'Assigned Location' },
  { key: 'documents', label: 'Employee Docs Upload' },
  { key: 'empType', label: 'Employment Type' },
  { key: 'joinDate', label: 'Joining Date' },
  { key: 'address', label: 'Street Address' },
  { key: 'city', label: 'City' },
  { key: 'country', label: 'Country' },
];

const EmployeeFieldConfigModal = ({ isOpen, onClose }) => {
  const {
    employeeFieldConfig = {},
    updateEmployeeFieldConfig,
    resetEmployeeFieldConfig,
    customFields = [],
    addCustomField,
    updateCustomField,
    deleteCustomField,
  } = useAdmin();

  const [newLabel, setNewLabel] = useState('');
  const [newType, setNewType] = useState('text');
  const [newRequired, setNewRequired] = useState(false);
  const [newOptions, setNewOptions] = useState('');

  if (!isOpen) return null;

  const handleAddCustom = (e) => {
    e.preventDefault();
    if (!newLabel.trim()) return;
    addCustomField({
      label: newLabel.trim(),
      type: newType,
      required: newRequired,
      options: newType === 'select' ? newOptions : '',
    });
    setNewLabel('');
    setNewType('text');
    setNewRequired(false);
    setNewOptions('');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[170] flex items-center justify-center p-3 sm:p-5">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-slate-900/65 backdrop-blur-sm"
        />
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          className="relative z-10 w-full max-w-2xl bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-100 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden"
        >
          {/* Header */}
          <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/40">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-600 text-white flex items-center justify-center shadow-sm">
                <Sliders size={18} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                  Configure Employee Form Fields
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Choose which fields are required and create custom fields for employee onboarding
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 text-left">
            {/* Section 1: Required Standard Fields */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Required Fields Rules
                </h3>
                <button
                  type="button"
                  onClick={resetEmployeeFieldConfig}
                  className="text-xs font-bold text-slate-500 hover:text-primary-600 flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw size={12} />
                  <span>Reset Defaults</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {BUILTIN_FIELDS.map((f) => {
                  const isReq = Boolean(employeeFieldConfig[f.key]);
                  return (
                    <label
                      key={f.key}
                      className={cn(
                        'flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-all',
                        isReq
                          ? 'bg-primary-50/60 dark:bg-primary-950/20 border-primary-200 dark:border-primary-800/50 text-slate-800 dark:text-slate-100'
                          : 'bg-slate-50/70 dark:bg-slate-800/40 border-slate-200/70 dark:border-slate-700/60 text-slate-600 dark:text-slate-300',
                        f.locked ? 'opacity-75 cursor-not-allowed' : 'cursor-pointer'
                      )}
                    >
                      <span>{f.label}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] uppercase tracking-wider text-slate-400">
                          {isReq ? 'Required' : 'Optional'}
                        </span>
                        <input
                          type="checkbox"
                          disabled={f.locked}
                          checked={isReq}
                          onChange={(e) => updateEmployeeFieldConfig({ [f.key]: e.target.checked })}
                          className="w-4 h-4 accent-primary-600 rounded cursor-pointer"
                        />
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Section 2: Custom Fields */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-4">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Custom Fields ({customFields.length})
              </h3>

              <form onSubmit={handleAddCustom} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200/70 dark:border-slate-700/60 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <div className="sm:col-span-5">
                    <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Field Label *</label>
                    <input
                      type="text"
                      value={newLabel}
                      onChange={(e) => setNewLabel(e.target.value)}
                      placeholder="e.g. Uniform Size, License No."
                      className="input-field h-10 text-xs"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">Field Type</label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value)}
                      className="select-field h-10 text-xs"
                    >
                      <option value="text">Text</option>
                      <option value="number">Number</option>
                      <option value="date">Date</option>
                      <option value="select">Dropdown</option>
                    </select>
                  </div>
                  <div className="sm:col-span-3 flex items-end">
                    <label className="flex items-center gap-2 h-10 px-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 w-full cursor-pointer text-xs font-bold text-slate-700 dark:text-slate-200">
                      <input
                        type="checkbox"
                        checked={newRequired}
                        onChange={(e) => setNewRequired(e.target.checked)}
                        className="w-4 h-4 accent-primary-600 rounded"
                      />
                      <span>Required</span>
                    </label>
                  </div>
                </div>

                {newType === 'select' && (
                  <div>
                    <label className="text-[10px] font-bold uppercase text-slate-500 block mb-1">
                      Dropdown Options (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={newOptions}
                      onChange={(e) => setNewOptions(e.target.value)}
                      placeholder="Small, Medium, Large, XL"
                      className="input-field h-10 text-xs"
                    />
                  </div>
                )}

                <div className="flex justify-end">
                  <button type="submit" className="btn-primary btn-compact text-xs cursor-pointer">
                    <Plus size={14} />
                    <span>Add Custom Field</span>
                  </button>
                </div>
              </form>

              <div className="space-y-2">
                {customFields.map((cf) => (
                  <div
                    key={cf.id}
                    className="flex items-center justify-between p-3 rounded-xl bg-white dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700/60"
                  >
                    <div>
                      <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                        {cf.label}
                        {cf.required && <span className="text-rose-500 ml-1">*</span>}
                      </p>
                      <p className="text-[10px] text-slate-400 uppercase font-semibold mt-0.5">
                        Type: {cf.type} {cf.options?.length ? `• Options: ${cf.options.join(', ')}` : ''}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="text-[11px] font-bold text-slate-500 flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(cf.required)}
                          onChange={(e) => updateCustomField(cf.id, { required: e.target.checked })}
                          className="w-3.5 h-3.5 accent-primary-600 rounded"
                        />
                        <span>Req</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => deleteCustomField(cf.id)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 cursor-pointer"
                        title="Delete Custom Field"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex justify-end">
            <button type="button" onClick={onClose} className="btn-primary flex items-center gap-2 cursor-pointer">
              <CheckCircle2 size={16} />
              <span>Done</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default EmployeeFieldConfigModal;
