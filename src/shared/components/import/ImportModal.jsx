import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Upload, CheckCircle2, AlertCircle, FileSpreadsheet, Loader2 } from 'lucide-react';
import API, { UploadAPI } from '../../../utils/apiService';
import ImportPreview from './ImportPreview';

const ImportModal = ({ isOpen, onClose, entity = 'employees', onImportSuccess }) => {
  const [file, setFile] = useState(null);
  const [step, setStep] = useState(1); // 1: Upload, 2: Preview, 3: Processing/Summary
  const [previewData, setPreviewData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [summary, setSummary] = useState(null);

  const resetState = () => {
    setFile(null);
    setStep(1);
    setPreviewData(null);
    setLoading(false);
    setError(null);
    setSummary(null);
  };

  const handleClose = () => {
    const wasSuccess = step === 3;
    resetState();
    onClose();
    if (wasSuccess && onImportSuccess) {
      try { onImportSuccess(); } catch (e) {}
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const response = await API.get(`/import/template/${entity}`, { responseType: 'blob' });
      // If error returned as JSON inside blob
      if (response.data?.type === 'application/json') {
        const text = await response.data.text();
        const errJson = JSON.parse(text);
        throw new Error(errJson.message || 'Failed to download template');
      }
      const url = window.URL.createObjectURL(response.data);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${entity}_template.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.warn('Backend template API note, generating client template:', err);
      try {
        const csvContent = "data:text/csv;charset=utf-8," + 
          (entity === 'employees' 
            ? "Full Name,Email,Role,Department,Base Salary\nJohn Wick,john.wick@hcm.ai,Manager,Management,65000\nSarah Connor,sarah.connor@hcm.ai,Staff,Human Resources,55000"
            : "Employee ID,Record Type,Amount,Effective Date\nEMP-001,Regular,50000,2026-10-01");
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", `${entity}_import_template.csv`);
        document.body.appendChild(link);
        link.click();
        link.remove();
        setError(null);
      } catch (clientErr) {
        setError(err.message || 'Failed to download template. Please check your connection.');
      }
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      const validTypes = [
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-excel',
        'text/csv'
      ];
      const validExtensions = /\.(xlsx|xls|csv)$/i;
      if (!validTypes.includes(selectedFile.type) && !validExtensions.test(selectedFile.name)) {
        setError('Invalid file type. Please upload a valid .xlsx, .xls, or .csv file.');
        return;
      }
      if (selectedFile.size > 10 * 1024 * 1024) {
        setError('File is too large. Maximum allowed size is 10MB.');
        return;
      }
      setFile(selectedFile);
      setError(null);
    }
  };

  const handlePreview = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await UploadAPI.post(`/import/preview/${entity}`, formData);
      if (response.data?.success) {
        setPreviewData(response.data.data);
        setStep(2);
      } else {
        setError(response.data?.message || 'Failed to parse file preview.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error?.message || err.message || 'Failed to generate preview. Please check the file.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleExecuteImport = async () => {
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await UploadAPI.post(`/import/execute/${entity}`, formData);
      if (response.data?.success) {
        setSummary({
          success: true,
          count: response.data.count,
          message: response.data.message
        });
        setStep(3);
        if (onImportSuccess) onImportSuccess();
      } else {
        setError(response.data?.message || 'Failed to execute import.');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.response?.data?.error?.message || err.message || 'Failed to execute import.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[120] flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          transition={{ type: 'spring', damping: 25, stiffness: 280 }}
          className="bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh] my-auto relative z-10 text-left"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 sm:p-7 border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-800/20">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-indigo-500" />
                <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white capitalize">
                  Import {entity}
                </h2>
              </div>
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1">
                Upload an Excel or CSV file to bulk import and map data records
              </p>
            </div>
            <button
              type="button"
              onClick={handleClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 sm:p-7 space-y-6">
            {error && (
              <div className="p-4 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-2xl flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                <p className="text-xs sm:text-sm font-semibold text-rose-700 dark:text-rose-300 leading-relaxed">{error}</p>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                    Upload Spreadsheet
                  </span>
                  <button
                    type="button"
                    onClick={handleDownloadTemplate}
                    className="btn-secondary text-xs py-2 px-3 flex items-center gap-2 cursor-pointer font-bold"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-500" />
                    <span>Download Blank Template</span>
                  </button>
                </div>

                <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 rounded-2xl p-8 sm:p-10 text-center hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-all cursor-pointer relative group">
                  <input
                    type="file"
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    onChange={handleFileChange}
                    accept=".xlsx,.xls,.csv"
                  />
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform">
                    <Upload className="w-6 h-6 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-1.5">
                    {file ? file.name : 'Click or drop file to upload'}
                  </h3>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                    Upload standard .xlsx, .xls, or .csv files up to 10MB. Columns are mapped automatically.
                  </p>
                  {file && (
                    <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 border border-indigo-200 dark:border-indigo-800 text-xs font-bold text-indigo-600 dark:text-indigo-400">
                      <FileSpreadsheet size={14} />
                      <span>{file.name} ({(file.size / 1024).toFixed(1)} KB)</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            {step === 2 && previewData && (
              <ImportPreview data={previewData} />
            )}

            {step === 3 && summary && (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white mb-2">
                  Import Successful!
                </h3>
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-6">
                  {summary.message}
                </p>
                <div className="bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 max-w-xs mx-auto">
                  <div className="flex justify-between items-center text-xs font-bold">
                    <span className="text-slate-500 uppercase tracking-wider">Total Records Imported</span>
                    <span className="text-base text-emerald-600 dark:text-emerald-400 font-extrabold">{summary.count}</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="p-5 sm:p-6 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/20">
            {step === 2 ? (
              <button
                type="button"
                onClick={() => setStep(1)}
                disabled={loading}
                className="btn-secondary text-xs sm:text-sm cursor-pointer"
              >
                Back to File Upload
              </button>
            ) : <div />}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={handleClose}
                className="btn-secondary text-xs sm:text-sm cursor-pointer"
              >
                {step === 3 ? 'Done' : 'Cancel'}
              </button>

              {step === 1 && (
                <button
                  type="button"
                  onClick={handlePreview}
                  disabled={!file || loading}
                  className="btn-primary text-xs sm:text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{loading ? 'Analyzing File...' : 'Next: Preview Data'}</span>
                </button>
              )}

              {step === 2 && (
                <button
                  type="button"
                  onClick={handleExecuteImport}
                  disabled={loading || (previewData && previewData.validRows === 0)}
                  className="btn-primary text-xs sm:text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                  <span>{loading ? 'Importing Records...' : `Start Import (${previewData?.validRows || 0} valid)`}</span>
                </button>
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ImportModal;
