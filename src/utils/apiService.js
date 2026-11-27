// ============================================================
// HCM Pure Frontend Service Layer (No Backend / No API / No DB)
// ============================================================
// All operations run locally in browser memory / storage so the
// UI remains 100% functional without any external backend or DB.
// ============================================================

import {
  ALL_FEATURES,
  buildRolePermissions,
  createInitialMockStore,
} from './frontendMockData';

const store = createInitialMockStore();

const ok = (data, extra = {}) => Promise.resolve({ data: { success: true, data, ...extra } });
const okRaw = (data) => Promise.resolve({ data });
const makeId = (prefix = 'id') => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const readStoredUser = () => {
  try {
    const raw = sessionStorage.getItem('hcm_user') || localStorage.getItem('hcm_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

const readStoredSettings = () => {
  try {
    const raw = localStorage.getItem('hcm_settings');
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {
    defaultCurrency: 'USD',
    defaultPhoneCountry: '+1',
    dateFormat: 'DD/MM/YYYY',
    defaultTimezone: 'UTC-08:00 (Pacific Standard Time)',
    masterCurrency: 'USD ($) - US Dollar',
  };
};

const inferRoleFromEmail = (email = '') => {
  const lower = String(email).toLowerCase();
  if (lower.includes('superadmin')) return 'SUPERADMIN';
  if (lower.includes('admin')) return 'ADMIN';
  if (lower.includes('hr')) return 'HR';
  if (lower.includes('manager')) return 'MANAGER';
  if (lower.includes('candidate')) return 'CANDIDATE';
  if (lower.includes('employee')) return 'EMPLOYEE';
  return 'ADMIN';
};

const fileToDataUrl = (file) =>
  new Promise((resolve) => {
    if (!file || typeof FileReader === 'undefined') {
      resolve('');
      return;
    }
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result || '');
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });

export const getBackendURL = () => '';

export const getActiveToken = () => {
  return sessionStorage.getItem('hcm_token') || localStorage.getItem('hcm_token');
};

// Lightweight local API/UploadAPI routers for components calling API.get/post/put/patch/delete directly
const handleLocalRequest = async (method, url = '', payload = null) => {
  const cleanUrl = String(url).split('?')[0];

  if (cleanUrl === '/settings/master-currency') {
    const settings = readStoredSettings();
    return ok({ currency: settings.masterCurrency || 'USD ($) - US Dollar' });
  }

  if (cleanUrl.startsWith('/import/template/')) {
    const entity = cleanUrl.split('/').pop() || 'employees';
    const csv =
      entity === 'employees'
        ? 'Full Name,Email,Role,Department,Base Salary\nJohn Wick,john.wick@hcm.ai,Manager,Management,65000\nSarah Connor,sarah.connor@hcm.ai,Staff,Human Resources,55000'
        : 'Employee ID,Record Type,Amount,Effective Date\nEMP-001,Regular,50000,2026-10-01';
    return okRaw(new Blob([csv], { type: 'text/csv' }));
  }

  if (cleanUrl.startsWith('/import/preview/')) {
    return ok({
      totalRows: 2,
      validRows: 2,
      invalidRows: 0,
      rows: [
        { row: 1, name: 'John Wick', email: 'john.wick@hcm.ai', status: 'Valid' },
        { row: 2, name: 'Sarah Connor', email: 'sarah.connor@hcm.ai', status: 'Valid' },
      ],
      errors: [],
    });
  }

  if (cleanUrl.startsWith('/import/execute/')) {
    return Promise.resolve({ data: { success: true, count: 2, message: 'Records imported locally (UI preview).' } });
  }

  if (cleanUrl === '/hr/payroll/snapshots' || cleanUrl === '/employee/payroll/snapshots' || cleanUrl === '/employee/payroll') {
    return ok(store.payrollSnapshots);
  }

  if (cleanUrl === '/employee/compensation') {
    return ok({ baseSalary: 65000, monthlyCTC: 65000, annualCTC: 780000, currency: 'USD' });
  }

  if (cleanUrl === '/employee/performance') {
    return ok({ goals: store.goals, skills: store.skills, reviews: store.reviews });
  }

  if (cleanUrl === '/employee/performance/goals') {
    if (method === 'POST') {
      const goal = { id: makeId('goal'), progress: 0, status: 'On Track', ...payload };
      store.goals.unshift(goal);
      return ok(goal);
    }
    return ok(store.goals);
  }

  if (cleanUrl.startsWith('/employee/performance/goals/')) {
    const id = cleanUrl.split('/')[4];
    if (method === 'DELETE') {
      store.goals = store.goals.filter((g) => g.id !== id);
      return ok({ deleted: true });
    }
    store.goals = store.goals.map((g) => (g.id === id ? { ...g, ...(payload || {}) } : g));
    return ok(store.goals.find((g) => g.id === id) || null);
  }

  if (cleanUrl === '/employee/performance/skills') {
    const skill = { id: makeId('sk'), ...payload };
    store.skills.push(skill);
    return ok(skill);
  }

  if (cleanUrl.startsWith('/employee/performance/skills/')) {
    const id = cleanUrl.split('/').pop();
    store.skills = store.skills.filter((s) => s.id !== id);
    return ok({ deleted: true });
  }

  if (cleanUrl === '/employee/performance/request-review') {
    return ok({ requested: true });
  }

  if (cleanUrl === '/employee/reimbursements' || cleanUrl === '/employee/benefits/claims') {
    if (method === 'POST') {
      const claim = { id: makeId('clm'), status: 'Pending', createdAt: new Date().toISOString(), ...payload };
      store.reimbursements.unshift(claim);
      return ok(claim);
    }
    return ok(store.reimbursements);
  }

  if (cleanUrl.startsWith('/employee/benefits/')) {
    return ok({ updated: true });
  }

  if (cleanUrl === '/employee/documents/dashboard') {
    const u = readStoredUser();
    const matchedUser = store.users.find((x) => x.email === u?.email || x.id === u?.id);
    const adminDocs = Array.isArray(matchedUser?.documents) ? matchedUser.documents : [];
    const mergedDocs = [
      ...adminDocs.filter((d) => !store.documents.some((sd) => sd.id === d.id)),
      ...store.documents,
    ];
    return ok({ totalDocuments: mergedDocs.length, categoriesCount: 4, recentUploads: mergedDocs.slice(0, 5) });
  }

  if (cleanUrl === '/employee/document-categories') {
    return ok(['Identification', 'Contract', 'Certification', 'Education', 'Other']);
  }

  if (cleanUrl === '/employee/documents') {
    if (method === 'POST') {
      let docName = payload?.name || 'Uploaded_Document.pdf';
      let docSize = payload?.size || '120 KB';
      let docCategory = payload?.category || 'Other';
      let url = payload?.fileBase64 || '';
      if (typeof FormData !== 'undefined' && payload instanceof FormData) {
        const file = payload.get('file');
        docName = payload.get('name') || file?.name || docName;
        docCategory = payload.get('category') || docCategory;
        docSize = payload.get('size') || docSize;
        if (file instanceof File) {
          url = await fileToDataUrl(file);
        }
      }
      const doc = {
        id: makeId('doc'),
        name: docName,
        category: docCategory,
        size: docSize,
        url,
        fileUrl: url,
        createdAt: new Date().toISOString(),
      };
      store.documents.unshift(doc);
      return ok(doc);
    }
    const u = readStoredUser();
    const matchedUser = store.users.find((x) => x.email === u?.email || x.id === u?.id);
    const adminDocs = (Array.isArray(matchedUser?.documents) ? matchedUser.documents : []).map((d) => ({
      ...d,
      fileUrl: d.fileUrl || d.url || '',
      createdAt: d.createdAt || d.uploadedAt || new Date().toISOString(),
      uploadedBy: 'Admin',
    }));
    const mergedDocs = [
      ...adminDocs.filter((d) => !store.documents.some((sd) => sd.id === d.id)),
      ...store.documents,
    ];
    return ok(mergedDocs);
  }

  if (cleanUrl.startsWith('/employee/documents/')) {
    const id = cleanUrl.split('/').pop();
    if (method === 'DELETE') {
      store.documents = store.documents.filter((d) => d.id !== id);
      return ok({ deleted: true });
    }
    return ok(store.documents.find((d) => d.id === id) || null);
  }

  if (cleanUrl === '/employee/ai/document-analyze') {
    return ok({
      documentType: 'Identity / Resume Document',
      confidence: 0.96,
      extractedFields: { status: 'Verified locally (UI preview)' },
    });
  }

  if (cleanUrl.includes('/download')) {
    return okRaw(new Blob(['HCM UI Preview Document'], { type: 'application/pdf' }));
  }

  return ok({});
};

const API = {
  defaults: { baseURL: '' },
  get: (url) => handleLocalRequest('GET', url),
  post: (url, data) => handleLocalRequest('POST', url, data),
  put: (url, data) => handleLocalRequest('PUT', url, data),
  patch: (url, data) => handleLocalRequest('PATCH', url, data),
  delete: (url) => handleLocalRequest('DELETE', url),
};

export const UploadAPI = {
  get: (url) => handleLocalRequest('GET', url),
  post: (url, data) => handleLocalRequest('POST', url, data),
  put: (url, data) => handleLocalRequest('PUT', url, data),
  patch: (url, data) => handleLocalRequest('PATCH', url, data),
  delete: (url) => handleLocalRequest('DELETE', url),
};

// ============================================================
// AUTH APIs (Pure Local Session)
// ============================================================
export const authAPI = {
  login: async ({ email }) => {
    const matched = store.users.find((u) => u.email.toLowerCase() === String(email || '').toLowerCase());
    const role = matched?.role || inferRoleFromEmail(email);
    const user = matched || {
      id: makeId('usr'),
      email: email || 'admin@hcm.ai',
      name: (email || 'User').split('@')[0],
      fullName: (email || 'User').split('@')[0],
      role,
      isActive: true,
      organization: store.organization,
    };
    return ok({ token: `local-ui-token-${role.toLowerCase()}`, user });
  },
  register: async ({ email, role = 'CANDIDATE' }) => {
    const newUser = {
      id: makeId('usr'),
      email,
      name: (email || 'Candidate').split('@')[0],
      fullName: (email || 'Candidate').split('@')[0],
      role: String(role).toUpperCase(),
      isActive: true,
      candidateProfile: { id: makeId('cand'), fullName: (email || 'Candidate').split('@')[0] },
    };
    store.users.push(newUser);
    return ok({ token: `local-ui-token-${newUser.role.toLowerCase()}`, user: newUser });
  },
  getMe: async () => {
    const current = readStoredUser() || store.users[1];
    return ok(current);
  },
  changePassword: async () => ok({ updated: true }, { message: 'Password updated locally.' }),
  getMyPermissions: async () => {
    const current = readStoredUser();
    const role = (current?.role || 'ADMIN').toUpperCase();
    const isSuperAdmin = role === 'SUPERADMIN';
    return ok({
      isSuperAdmin,
      role,
      roleName: role === 'SUPERADMIN' ? 'Super Admin' : role,
      permissions: buildRolePermissions(role),
      employeePermissions: buildRolePermissions('EMPLOYEE'),
      entitlements: ALL_FEATURES.map((f) => f.id),
      planName: 'Enterprise',
      isCustomOverride: false,
      landingPage: `/${role.toLowerCase()}/dashboard`,
    });
  },
  resetForgottenPassword: async () => ok({ reset: true }, { message: 'Password reset locally.' }),
};

// ============================================================
// EMPLOYEE APIs
// ============================================================
export const employeeAPI = {
  getDashboard: async () => {
    const current = readStoredUser();
    const matchedUser = store.users.find((u) => u.email?.toLowerCase() === current?.email?.toLowerCase()) || store.users[4];
    const assignedLocation = matchedUser?.location || current?.location || 'Downtown Client Hub';
    const locObj = store.locations.find((l) => l.name === assignedLocation) || store.locations[0];
    return ok({
      employee: {
        id: current?.employeeProfile?.id || 'emp_004',
        name: current?.name || current?.fullName || 'Bob Marley',
        avatar: current?.avatar || null,
        designation: current?.employeeProfile?.designation || 'Field Operations Associate',
        department: current?.employeeProfile?.department?.name || 'Field Operations',
        location: assignedLocation,
        locationDetails: locObj,
        employeeCode: current?.employeeProfile?.employeeId || 'EMP-004',
        shift: 'General Day Shift (09:00 - 18:00)',
        shiftDetails: store.shifts[0],
      },
      attendance: {
        isClockedIn: false,
        clockInTime: null,
        mode: 'App Geo Check-in',
        workedSeconds: 0,
        weeklyHours: [
          { day: 'Mon', hours: 8.2 },
          { day: 'Tue', hours: 8.5 },
          { day: 'Wed', hours: 7.9 },
          { day: 'Thu', hours: 8.4 },
          { day: 'Fri', hours: 8.0 },
        ],
      },
      leaveBalance: { sick: 6, annual: 12, casual: 5, unpaid: 0 },
      tasks: store.tasks,
      announcements: store.announcements,
    });
  },
  getProfile: async () => {
    const current = readStoredUser() || store.users[4];
    const assignedLocation = current?.location || current?.employeeProfile?.location || 'Downtown Client Hub';
    const locObj = store.locations.find((l) => l.name === assignedLocation) || store.locations[0];
    return ok({
      ...current,
      fullName: current?.name || current?.fullName || 'Bob Marley',
      email: current?.email || 'employee@hcm.ai',
      phone: current?.employeeProfile?.phone || '9876543213',
      designation: current?.employeeProfile?.designation || 'Field Operations Associate',
      department: current?.employeeProfile?.department || store.departments[2],
      location: assignedLocation,
      locationDetails: locObj,
    });
  },
  updateProfile: async (data) => ok(data),

  clockIn: async (data = {}) => {
    const current = readStoredUser() || store.users[4];
    const now = data.timestamp || new Date().toISOString();
    const todayStr = now.split('T')[0];
    const assignedLocation = data.location || current?.location || current?.employeeProfile?.location || 'Downtown Client Hub';
    const entry = {
      id: makeId('att'),
      userId: current?.id || 'usr_emp_004',
      date: todayStr,
      clockIn: now,
      clockOut: null,
      mode: data.mode || 'App Geo Check-in',
      status: 'Present',
      location: assignedLocation,
      locationId: data.locationId || current?.locationId || 'loc-1',
      latitude: data.latitude ?? 37.7749,
      longitude: data.longitude ?? -122.4194,
      geofenceStatus: data.geofenceStatus || 'Inside Geofence',
      geofenceDistanceMeters: data.geofenceDistanceMeters ?? 25,
      photoProof: data.photoProof || null,
      timestamp: now,
    };
    store.attendanceLogs.unshift(entry);
    return ok(entry);
  },
  clockOut: async () => {
    const current = readStoredUser() || store.users[4];
    const active = store.attendanceLogs.find((l) => (l.userId === current?.id || !current?.id) && !l.clockOut) || store.attendanceLogs[0];
    if (active) active.clockOut = new Date().toISOString();
    return ok(active || { clockOut: new Date().toISOString() });
  },
  checkIn: (data) => employeeAPI.clockIn(data),
  checkOut: () => employeeAPI.clockOut(),
  getCurrentAttendance: async () => ok(store.attendanceLogs[0] || { isClockedIn: false, status: 'Not Clocked In' }),
  getAttendanceHistory: async () => ok(store.attendanceLogs),
  getAttendance: async () => ok(store.attendanceLogs),

  getLeaveSummary: async () => ok({ sick: 6, annual: 12, casual: 5, unpaid: 0 }),
  aiBuildResume: async (details) => ok({ summary: 'Professionally formatted resume preview.', details }),
  aiPolicyAssistant: async (query) => ok({ answer: `Local policy guidance for: "${query}". Please consult the Compliance Center for full policy documents.` }),
  aiAttendanceInsights: async () => ok({ summary: 'Team attendance rate is 96% this week with minimal late check-ins.' }),
  aiPayrollInsights: async () => ok({ summary: 'Payroll deductions and tax slabs are aligned with your configured structure.' }),
  aiLeaveRecommendations: async () => ok({ recommendation: 'Leave balance is healthy; no team overlap conflicts detected.' }),
  aiPerformanceSummaries: async () => ok({ summary: 'Consistent delivery across sprint milestones with strong collaboration.' }),
  aiDocumentAnalyze: (formData) => API.post('/employee/ai/document-analyze', formData),
  aiAnalytics: async (query) => ok({ answer: `UI analytics preview for: ${query}`, metrics: [] }),
  aiGenerateLetter: async (letterType, contextData) => ok({ content: `To Whom It May Concern,\n\nThis ${letterType || 'official'} letter is generated in local UI mode for ${contextData?.employeeName || 'Employee'}.\n\nSincerely,\nHR Operations` }),
  aiCopilotChat: async (message) => ok({ reply: `UI Preview Copilot: "${message}" — backend AI service has been removed as requested.` }),

  getLeaveBalance: async () => ok({ sick: 6, annual: 12, casual: 5, unpaid: 0 }),
  getLeaves: async () => ok(store.leaves),
  requestLeave: async (data) => {
    const item = { id: makeId('lv'), status: 'PENDING', createdAt: new Date().toISOString(), ...data };
    store.leaves.unshift(item);
    return ok(item);
  },
  applyLeave: (data) => employeeAPI.requestLeave(data),
  cancelLeave: async (id) => {
    store.leaves = store.leaves.filter((l) => l.id !== id);
    return ok({ cancelled: true });
  },

  getPayslips: async () => ok(store.payrollSnapshots),
  getPerformance: async () => ok({ goals: store.goals, skills: store.skills, reviews: store.reviews }),
  getBenefits: async () => ok({ availablePlans: store.benefits, enrolledPlans: [store.benefits[0]], claims: store.reimbursements }),
  submitBenefitClaim: async (data) => {
    const claim = { id: makeId('clm'), status: 'Pending', createdAt: new Date().toISOString(), ...data };
    store.reimbursements.unshift(claim);
    return ok(claim);
  },
  enrollBenefitPlan: async (data) => ok({ enrolled: true, ...data }),
  unenrollBenefitPlan: async (data) => ok({ unenrolled: true, ...data }),
  getTasks: async () => ok(store.tasks),

  getTickets: async () => ok(store.tickets),
  createTicket: async (data) => {
    const t = { id: makeId('tkt'), status: 'Open', createdAt: new Date().toISOString(), messages: [], ...data };
    store.tickets.unshift(t);
    return ok(t);
  },
  replyTicket: async (id, text, attachmentBase64) => {
    const msg = { id: makeId('msg'), text, attachmentBase64, createdAt: new Date().toISOString(), senderName: 'You' };
    store.tickets = store.tickets.map((t) => (t.id === id ? { ...t, messages: [...(t.messages || []), msg] } : t));
    return ok(msg);
  },
  deleteTicketMessage: async (id, msgId) => {
    store.tickets = store.tickets.map((t) => (t.id === id ? { ...t, messages: (t.messages || []).filter((m) => m.id !== msgId) } : t));
    return ok({ deleted: true });
  },
  getHolidays: async () => ok(store.holidays),
  getAnnouncements: async () => ok(store.announcements),

  getDocuments: async () => ok(store.documents),
  uploadDocument: (data) => API.post('/employee/documents', data),
  uploadDocumentFile: async (formData) => {
    const res = await UploadAPI.post('/employee/documents', formData);
    return res.data;
  },
  deleteDocument: (id) => API.delete(`/employee/documents/${id}`),

  submitResignation: async (data) => {
    const item = { id: makeId('res'), status: 'Submitted', createdAt: new Date().toISOString(), ...data };
    store.resignations.unshift(item);
    return ok(item);
  },
  getResignation: async () => ok(store.resignations[0] || null),

  createGoal: (data) => API.post('/employee/performance/goals', data),
  updateGoal: (id, data) => API.patch(`/employee/performance/goals/${id}`, data),
  updateGoalProgress: (id, progress) => API.patch(`/employee/performance/goals/${id}`, { progress }),
  deleteGoal: (id) => API.delete(`/employee/performance/goals/${id}`),
  upsertSkill: (data) => API.post('/employee/performance/skills', data),
  deleteSkill: (id) => API.delete(`/employee/performance/skills/${id}`),
  resign: (data) => employeeAPI.submitResignation(data),

  getPolicies: async () => ok(store.policies),
  acknowledgePolicy: async (id) => {
    store.policies = store.policies.map((p) => (p.id === id ? { ...p, acknowledged: true } : p));
    return ok({ acknowledged: true });
  },
  acceptPolicy: (id) => employeeAPI.acknowledgePolicy(id),

  getSettings: async () => ok(readStoredSettings()),
  updateSettings: async (data) => settingsAPI.updateSettings(data),
  updatePassword: async () => ok({ updated: true }),
  requestIncrement: async (data) => {
    const req = { id: makeId('inc'), status: 'Pending', createdAt: new Date().toISOString(), ...data };
    store.incrementRequests.unshift(req);
    return ok(req);
  },
};

// ============================================================
// MANAGER APIs
// ============================================================
export const managerAPI = {
  getDashboard: async () =>
    ok({
      metrics: { teamSize: 4, presentToday: 4, pendingLeaveApprovals: store.leaves.length, performanceAlerts: 0 },
      performanceAlerts: [],
    }),
  getTeam: async () => ok(store.users.filter((u) => u.employeeProfile).map((u) => ({ ...u.employeeProfile, userId: u.id, user: u }))),
  addTeamMember: async (data) => ok({ id: makeId('emp'), ...data }),
  getOrgEmployees: async () => ok(store.users.filter((u) => u.employeeProfile).map((u) => ({ ...u.employeeProfile, userId: u.id, user: u }))),
  getTeamAttendance: async () => ok(store.attendanceLogs),
  addManualAttendance: async (data) => {
    const entry = { id: makeId('att'), ...data };
    store.attendanceLogs.unshift(entry);
    return ok(entry);
  },
  getAiAttendanceSummary: () => employeeAPI.aiAttendanceInsights(),

  getTeamLeaves: async () => ok(store.leaves),
  addTeamLeaveRequest: (data) => employeeAPI.requestLeave(data),
  reviewLeave: async (id, data) => {
    store.leaves = store.leaves.map((l) => (l.id === id ? { ...l, ...data } : l));
    return ok(store.leaves.find((l) => l.id === id));
  },

  getTeamTasks: async () => ok(store.tasks),
  assignTask: async (data) => {
    const t = { id: makeId('tsk'), status: 'Pending', ...data };
    store.tasks.unshift(t);
    return ok(t);
  },
  updateTask: async (id, data) => {
    store.tasks = store.tasks.map((t) => (t.id === id ? { ...t, ...data } : t));
    return ok(store.tasks.find((t) => t.id === id));
  },
  deleteTask: async (id) => {
    store.tasks = store.tasks.filter((t) => t.id !== id);
    return ok({ deleted: true });
  },

  getTeamPerformance: async () => ok(store.goals),
  addPerformanceGoal: (data) => API.post('/employee/performance/goals', data),
  updatePerformanceGoal: (id, data) => API.patch(`/employee/performance/goals/${id}`, data),
  deletePerformanceGoal: (id) => API.delete(`/employee/performance/goals/${id}`),

  getTeamReviews: async () => ok(store.reviews),
  createTeamReview: async (data) => {
    const r = { id: makeId('rev'), createdAt: new Date().toISOString(), ...data };
    store.reviews.unshift(r);
    return ok(r);
  },
  updateTeamReview: async (id, data) => {
    store.reviews = store.reviews.map((r) => (r.id === id ? { ...r, ...data } : r));
    return ok(store.reviews.find((r) => r.id === id));
  },
  deleteTeamReview: async (id) => {
    store.reviews = store.reviews.filter((r) => r.id !== id);
    return ok({ deleted: true });
  },

  getIncrementRequests: async () => ok(store.incrementRequests),
  requestSalaryIncrement: (data) => employeeAPI.requestIncrement(data),
  approveIncrementRequest: async (id) => {
    store.incrementRequests = store.incrementRequests.map((i) => (i.id === id ? { ...i, status: 'Approved' } : i));
    return ok({ approved: true });
  },
  rejectIncrementRequest: async (id) => {
    store.incrementRequests = store.incrementRequests.map((i) => (i.id === id ? { ...i, status: 'Rejected' } : i));
    return ok({ rejected: true });
  },

  getResignations: async () => ok(store.resignations),
  reviewResignation: async (id, data) => {
    store.resignations = store.resignations.map((r) => (r.id === id ? { ...r, ...data } : r));
    return ok({ updated: true });
  },
  getManagerReimbursements: async () => ok(store.reimbursements),
  reviewManagerReimbursement: async (id, data) => {
    store.reimbursements = store.reimbursements.map((r) => (r.id === id ? { ...r, ...data } : r));
    return ok({ updated: true });
  },
};

// ============================================================
// HR APIs
// ============================================================
export const hrAPI = {
  getJobs: async () => ok(store.jobs),
  createJob: async (data) => {
    const job = { id: makeId('job'), status: 'Published', isActive: true, applicantCount: 0, createdAt: new Date().toISOString(), ...data };
    store.jobs.unshift(job);
    return ok(job);
  },
  updateJob: async (id, data) => {
    store.jobs = store.jobs.map((j) => (j.id === id ? { ...j, ...data } : j));
    return ok(store.jobs.find((j) => j.id === id));
  },
  deleteJob: async (id) => {
    store.jobs = store.jobs.filter((j) => j.id !== id);
    return ok({ deleted: true });
  },

  getApplications: async () => ok(store.applications),
  createApplication: async (data) => {
    const app = { id: makeId('app'), status: 'Applied', appliedAt: new Date().toISOString(), ...data };
    store.applications.unshift(app);
    return ok(app);
  },
  updateApplicationStatus: async (id, data) => {
    store.applications = store.applications.map((a) => (a.id === id ? { ...a, ...data } : a));
    return ok(store.applications.find((a) => a.id === id));
  },
  trackCandidateProfile: async (id, data) => hrAPI.updateApplicationStatus(id, data),
  deleteApplication: async (id) => {
    store.applications = store.applications.filter((a) => a.id !== id);
    return ok({ deleted: true });
  },

  getInterviews: async () => ok(store.interviews),
  scheduleInterview: async (data) => {
    const iv = { id: makeId('int'), status: 'Scheduled', ...data };
    store.interviews.unshift(iv);
    return ok(iv);
  },
  updateInterview: async (id, data) => {
    store.interviews = store.interviews.map((i) => (i.id === id ? { ...i, ...data } : i));
    return ok(store.interviews.find((i) => i.id === id));
  },
  deleteInterview: async (id) => {
    store.interviews = store.interviews.filter((i) => i.id !== id);
    return ok({ deleted: true });
  },
  updateInterviewStatus: (id, data) => hrAPI.updateInterview(id, data),
  submitInterviewFeedback: (id, data) => hrAPI.updateInterview(id, data),

  getAllEmployees: async () => ok(store.users.filter((u) => u.employeeProfile)),
  onboardEmployee: async (data) => adminAPI.createUser({ ...data, role: 'EMPLOYEE' }),
  deactivateEmployee: async (id) => adminAPI.toggleUserActive(id),

  getAllLeaves: async () => ok(store.leaves),
  createLeave: (data) => employeeAPI.requestLeave(data),
  reviewLeave: (id, data) => managerAPI.reviewLeave(id, data),

  getAllTickets: async () => ok(store.tickets),
  createTicket: (data) => employeeAPI.createTicket(data),
  replyTicket: async (id, data) => employeeAPI.replyTicket(id, data?.text || 'Reply sent', data?.attachmentUrl || null),
  updateTicketStatus: async (id, data) => {
    store.tickets = store.tickets.map((t) => (t.id === id ? { ...t, ...data } : t));
    return ok(store.tickets.find((t) => t.id === id));
  },

  getOffers: async () => ok(store.offers),
  createOffer: async (data) => {
    const off = { id: makeId('off'), status: 'Sent', createdAt: new Date().toISOString(), ...data };
    store.offers.unshift(off);
    return ok(off);
  },
  updateOffer: async (id, data) => {
    store.offers = store.offers.map((o) => (o.id === id ? { ...o, ...data } : o));
    return ok(store.offers.find((o) => o.id === id));
  },
  deleteOffer: async (id) => {
    store.offers = store.offers.filter((o) => o.id !== id);
    return ok({ deleted: true });
  },

  getOnboarding: async () => ok(store.onboarding),
  createOnboarding: async (data) => {
    const item = { id: makeId('onb'), status: 'In Progress', ...data };
    store.onboarding.unshift(item);
    return ok(item);
  },
  updateOnboarding: async (id, data) => {
    store.onboarding = store.onboarding.map((o) => (o.id === id ? { ...o, ...data } : o));
    return ok(store.onboarding.find((o) => o.id === id));
  },
  deleteOnboarding: async (id) => {
    store.onboarding = store.onboarding.filter((o) => o.id !== id);
    return ok({ deleted: true });
  },
  remindManager: async () => ok({ reminded: true }),
  sendWelcomeEmail: async () => ok({ sent: true }),
  getReports: async () => ok({ summary: {}, records: [] }),

  getIncrementRequests: async () => ok(store.incrementRequests),
  approveIncrement: (id) => managerAPI.approveIncrementRequest(id),
  rejectIncrement: (id) => managerAPI.rejectIncrementRequest(id),
  getPayrollSnapshots: async () => ok(store.payrollSnapshots),
  runPayroll: async (data) => {
    const snap = { id: makeId('pay'), status: 'Draft', ...data };
    store.payrollSnapshots.unshift(snap);
    return ok(snap);
  },
  runPayrollBatch: async () => ok(store.payrollSnapshots),
  finalizePayroll: async (id) => {
    store.payrollSnapshots = store.payrollSnapshots.map((p) => (p.id === id ? { ...p, status: 'Paid' } : p));
    return ok({ finalized: true });
  },

  getCandidateAiSummary: async () => ok({ summary: 'Strong technical alignment and communication skills.' }),
  promoteCandidate: async (id, data) => ok({ promoted: true, id, ...data }),
  initiateTermination: async (data) => {
    const exit = { id: makeId('exit'), status: 'Initiated', ...data };
    store.exits.unshift(exit);
    return ok(exit);
  },
  getExits: async () => ok(store.exits),
  updateClearanceStatus: async (id, data) => {
    store.exits = store.exits.map((e) => (e.id === id ? { ...e, ...data } : e));
    return ok({ updated: true });
  },
  finalizeExit: async (id) => {
    store.exits = store.exits.map((e) => (e.id === id ? { ...e, status: 'Completed' } : e));
    return ok({ finalized: true });
  },
  reviewResignationHr: (id, data) => managerAPI.reviewResignation(id, data),
  confirmProbation: async () => ok({ confirmed: true }),
  extendProbation: async () => ok({ extended: true }),
};

// ============================================================
// ADMIN APIs
// ============================================================
export const adminAPI = {
  completeOrgSetup: async () => {
    store.organization.setupComplete = true;
    return ok(store.organization);
  },
  getDashboardStats: async () => adminAPI.getStats(),
  getStats: async () =>
    ok({
      totalEmployees: store.users.filter((u) => u.role !== 'CANDIDATE').length,
      activeEmployees: store.users.filter((u) => u.role !== 'CANDIDATE' && u.isActive).length,
      totalDepartments: store.departments.length,
      openPositions: store.jobs.length,
      targetPayroll: 382000,
    }),

  getOrganization: async () => ok(store.organization),
  createOrganization: async (data) => {
    store.organization = { ...store.organization, ...data };
    return ok(store.organization);
  },
  updateOrganization: async (_id, data) => {
    store.organization = { ...store.organization, ...data };
    return ok(store.organization);
  },
  uploadOrganizationLogo: async (formData) => {
    const file = formData?.get?.('file');
    const url = file ? await fileToDataUrl(file) : '';
    store.organization.logoUrl = url;
    return ok({ logoUrl: url, url });
  },
  deleteOrganizationLogo: async () => {
    store.organization.logoUrl = null;
    return ok({ deleted: true });
  },
  getSettings: async () => ok(readStoredSettings()),
  updateSettings: async (data) => settingsAPI.updateSettings(data),
  resetSettings: async () => {
    localStorage.removeItem('hcm_settings');
    return ok(readStoredSettings());
  },

  getDepartments: async () => ok(store.departments),
  createDepartment: async (data) => {
    const d = { id: makeId('dept'), status: 'Active', _count: { employees: 0 }, ...data };
    store.departments.push(d);
    return ok(d);
  },
  updateDepartment: async (id, data) => {
    store.departments = store.departments.map((d) => (d.id === id ? { ...d, ...data } : d));
    return ok(store.departments.find((d) => d.id === id));
  },
  deleteDepartment: async (id) => {
    store.departments = store.departments.filter((d) => d.id !== id);
    return ok({ deleted: true });
  },

  getLocations: async () => ok(store.locations),
  createLocation: async (data) => {
    const l = { id: makeId('loc'), status: 'Active', geofenceRadiusMeters: 250, ...data };
    store.locations.push(l);
    return ok(l);
  },
  updateLocation: async (id, data) => {
    store.locations = store.locations.map((l) => (l.id === id ? { ...l, ...data } : l));
    return ok(store.locations.find((l) => l.id === id));
  },
  deleteLocation: async (id) => {
    store.locations = store.locations.filter((l) => l.id !== id);
    return ok({ deleted: true });
  },

  getOrgChart: async () => ok({ nodes: store.users, departments: store.departments }),

  getAllUsers: async () => ok(store.users),
  createUser: async (data) => {
    const deptObj = store.departments.find((d) => d.name === data.department) || store.departments[0];
    const locObj = store.locations.find((l) => l.name === data.location || l.id === data.locationId);
    const u = {
      id: makeId('usr'),
      isActive: true,
      status: data.status || 'Active',
      createdAt: new Date().toISOString(),
      location: locObj?.name || data.location || '',
      locationId: locObj?.id || data.locationId || '',
      documents: Array.isArray(data.documents) ? data.documents : [],
      customFields: data.customFields || {},
      ...data,
      employeeProfile: {
        id: makeId('emp'),
        employeeId: data.empId || `EMP-${String(store.users.length + 1).padStart(3, '0')}`,
        fullName: data.name || data.fullName || 'New User',
        phone: data.phone || '',
        designation: data.designation || 'Team Member',
        joiningDate: data.joinDate || new Date().toISOString(),
        employmentType: data.empType || 'Full-time',
        department: deptObj,
        location: locObj?.name || data.location || '',
        locationId: locObj?.id || data.locationId || '',
      },
    };
    store.users.unshift(u);
    return ok(u);
  },
  updateUser: async (id, data) => {
    const deptObj = data.department ? (store.departments.find((d) => d.name === data.department) || { name: data.department }) : undefined;
    const locObj = data.location ? store.locations.find((l) => l.name === data.location || l.id === data.locationId) : undefined;
    store.users = store.users.map((u) => {
      if (u.id !== id) return u;
      return {
        ...u,
        ...data,
        location: locObj?.name || data.location || u.location || '',
        locationId: locObj?.id || data.locationId || u.locationId || '',
        documents: Array.isArray(data.documents) ? data.documents : (u.documents || []),
        customFields: data.customFields || u.customFields || {},
        employeeProfile: {
          ...(u.employeeProfile || {}),
          fullName: data.name || u.employeeProfile?.fullName || u.name,
          phone: data.phone ?? u.employeeProfile?.phone,
          designation: data.designation ?? u.employeeProfile?.designation,
          department: deptObj || u.employeeProfile?.department,
          location: locObj?.name || data.location || u.employeeProfile?.location || '',
          locationId: locObj?.id || data.locationId || u.employeeProfile?.locationId || '',
        },
      };
    });
    return ok(store.users.find((u) => u.id === id));
  },
  changeUserRole: async (id, data) => adminAPI.updateUser(id, data),
  revokeUserRole: async (id) => adminAPI.updateUser(id, { role: 'EMPLOYEE' }),
  toggleUserActive: async (id) => {
    store.users = store.users.map((u) => (u.id === id ? { ...u, isActive: !u.isActive, status: !u.isActive ? 'Active' : 'Inactive' } : u));
    return ok(store.users.find((u) => u.id === id));
  },
  deleteUser: async (id) => {
    store.users = store.users.filter((u) => u.id !== id);
    return ok({ deleted: true });
  },

  getAllPayslips: async () => ok(store.payrollSnapshots),
  generatePayslip: async (data) => hrAPI.runPayroll(data),
  markPayslipPaid: async (id) => hrAPI.finalizePayroll(id),

  getAuditLogs: async () => ok(store.auditLogs, { pagination: { page: 1, limit: 20, total: store.auditLogs.length, totalPages: 1 } }),

  getPolicies: async () => ok(store.policies),
  createPolicy: async (data) => {
    const p = { id: makeId('pol'), status: 'Active', ...data };
    store.policies.unshift(p);
    return ok(p);
  },
  updatePolicy: async (id, data) => {
    store.policies = store.policies.map((p) => (p.id === id ? { ...p, ...data } : p));
    return ok(store.policies.find((p) => p.id === id));
  },
  deletePolicy: async (id) => {
    store.policies = store.policies.filter((p) => p.id !== id);
    return ok({ deleted: true });
  },
  toggleArchivePolicy: async (id) => adminAPI.updatePolicy(id, { status: 'Archived' }),
  renewPolicy: async (id, data) => adminAPI.updatePolicy(id, data),
  sendPolicyReminder: async () => ok({ sent: true }),
  resolvePolicy: async (id) => adminAPI.updatePolicy(id, { status: 'Resolved' }),

  getRoles: async () => ok(store.roles),
  getRoleHistory: async () => ok(store.roleHistory),
  createRole: async (data) => {
    const r = { id: makeId('role'), ...data };
    store.roles.push(r);
    return ok(r);
  },
  updateRole: async (id, data) => {
    store.roles = store.roles.map((r) => (r.id === id ? { ...r, ...data } : r));
    return ok(store.roles.find((r) => r.id === id));
  },
  deleteRole: async (id) => {
    store.roles = store.roles.filter((r) => r.id !== id);
    return ok({ deleted: true });
  },
  duplicateRole: async (id) => {
    const orig = store.roles.find((r) => r.id === id);
    const copy = { ...(orig || {}), id: makeId('role'), name: `${orig?.name || 'Role'} Copy` };
    store.roles.push(copy);
    return ok(copy);
  },
  archiveRole: async (id) => adminAPI.updateRole(id, { archived: true }),
  restoreRole: async (id) => adminAPI.updateRole(id, { archived: false }),
  exportRole: async (id) => ok(store.roles.find((r) => r.id === id) || {}),
  importRole: async (data) => adminAPI.createRole(data),

  getHolidays: async () => ok(store.holidays),
  createHoliday: async (data) => {
    const h = { id: makeId('hol'), ...data };
    store.holidays.push(h);
    return ok(h);
  },
  updateHoliday: async (id, data) => {
    store.holidays = store.holidays.map((h) => (h.id === id ? { ...h, ...data } : h));
    return ok(store.holidays.find((h) => h.id === id));
  },
  deleteHoliday: async (id) => {
    store.holidays = store.holidays.filter((h) => h.id !== id);
    return ok({ deleted: true });
  },

  getCalendars: async () => ok(store.calendars),
  createCalendar: async (data) => {
    const c = { id: makeId('cal'), ...data };
    store.calendars.push(c);
    return ok(c);
  },
  updateCalendar: async (id, data) => {
    store.calendars = store.calendars.map((c) => (c.id === id ? { ...c, ...data } : c));
    return ok(store.calendars.find((c) => c.id === id));
  },
  deleteCalendar: async (id) => {
    store.calendars = store.calendars.filter((c) => c.id !== id);
    return ok({ deleted: true });
  },
  assignCalendar: async (data) => ok({ assigned: true, ...data }),
  removeAssignment: async () => ok({ removed: true }),

  getShifts: async () => okRaw(store.shifts),
  createShift: async (data) => {
    const s = { id: makeId('shift'), ...data };
    store.shifts.push(s);
    return ok(s);
  },
  updateShift: async (id, data) => {
    store.shifts = store.shifts.map((s) => (s.id === id ? { ...s, ...data } : s));
    return ok(store.shifts.find((s) => s.id === id));
  },
  deleteShift: async (id) => {
    store.shifts = store.shifts.filter((s) => s.id !== id);
    return ok({ deleted: true });
  },

  getOvertimePolicies: async () => okRaw(store.overtimePolicies),
  createOvertimePolicy: async (data) => {
    const o = { id: makeId('ot'), ...data };
    store.overtimePolicies.push(o);
    return ok(o);
  },
  updateOvertimePolicy: async (id, data) => {
    store.overtimePolicies = store.overtimePolicies.map((o) => (o.id === id ? { ...o, ...data } : o));
    return ok(store.overtimePolicies.find((o) => o.id === id));
  },
  deleteOvertimePolicy: async (id) => {
    store.overtimePolicies = store.overtimePolicies.filter((o) => o.id !== id);
    return ok({ deleted: true });
  },

  getBenefits: async () => ok(store.benefits),
  createBenefit: async (data) => {
    const b = { id: makeId('ben'), ...data };
    store.benefits.push(b);
    return ok(b);
  },
  updateBenefit: async (id, data) => {
    store.benefits = store.benefits.map((b) => (b.id === id ? { ...b, ...data } : b));
    return ok(store.benefits.find((b) => b.id === id));
  },
  deleteBenefit: async (id) => {
    store.benefits = store.benefits.filter((b) => b.id !== id);
    return ok({ deleted: true });
  },

  getAiModules: async () => ok(store.aiModules),
  updateAiModule: async (id, data) => {
    store.aiModules = store.aiModules.map((m) => (m.id === id ? { ...m, ...data } : m));
    return ok(store.aiModules.find((m) => m.id === id));
  },
  getAiLogs: async () => ok(store.aiLogs),
  createAiLog: async (data) => {
    const l = { id: makeId('ailog'), createdAt: new Date().toISOString(), ...data };
    store.aiLogs.unshift(l);
    return ok(l);
  },

  getIntegrations: async () => ok(store.integrations),
  createIntegration: async (data) => {
    const i = { id: makeId('intg'), ...data };
    store.integrations.push(i);
    return ok(i);
  },
  updateIntegration: async (id, data) => {
    store.integrations = store.integrations.map((i) => (i.id === id ? { ...i, ...data } : i));
    return ok(store.integrations.find((i) => i.id === id));
  },
  deleteIntegration: async (id) => {
    store.integrations = store.integrations.filter((i) => i.id !== id);
    return ok({ deleted: true });
  },

  getBillingPlan: async () => ok(store.pricingPlans[2]),
  updateBillingPlan: async (_id, data) => ok({ ...store.pricingPlans[2], ...data }),
  getInvoices: async () => ok(store.invoices),
  createInvoice: async (data) => {
    const inv = { id: makeId('inv'), ...data };
    store.invoices.unshift(inv);
    return ok(inv);
  },
  updateInvoice: async (id, data) => {
    store.invoices = store.invoices.map((i) => (i.id === id ? { ...i, ...data } : i));
    return ok(store.invoices.find((i) => i.id === id));
  },
  deleteInvoice: async (id) => {
    store.invoices = store.invoices.filter((i) => i.id !== id);
    return ok({ deleted: true });
  },
  exportInvoices: async () => okRaw(new Blob([JSON.stringify(store.invoices, null, 2)], { type: 'application/json' })),
  getPaymentMethod: async () => ok({ type: 'Visa', last4: '4242', expiry: '12/28', cardholder: 'Enterprise Client' }),
  savePaymentMethod: async (data) => ok(data),

  getAllAttendance: async () => ok(store.attendanceLogs),
  addManualAttendance: (data) => managerAPI.addManualAttendance(data),
  updateAttendance: async (id, data) => {
    store.attendanceLogs = store.attendanceLogs.map((a) => (a.id === id ? { ...a, ...data } : a));
    return ok(store.attendanceLogs.find((a) => a.id === id));
  },
  deleteAttendance: async (id) => {
    store.attendanceLogs = store.attendanceLogs.filter((a) => a.id !== id);
    return ok({ deleted: true });
  },
  getAllLeaves: async () => ok(store.leaves),
  reviewLeave: (id, data) => managerAPI.reviewLeave(id, data),
  getSalaryComponents: async () => okRaw(store.salaryComponents),
  getDeductions: async () => okRaw(store.deductions),

  getResignations: async () => ok(store.resignations),
  overrideResignation: (id, data) => managerAPI.reviewResignation(id, data),

  getReports: async () => ok([]),
  createReport: async (data) => ok({ id: makeId('rep'), createdAt: new Date().toISOString(), ...data }),
  deleteReport: async () => ok({ deleted: true }),
  getReportData: async () => ok({ users: store.users, departments: store.departments, payroll: store.payrollSnapshots }),
};

// ============================================================
// SUPERADMIN APIs
// ============================================================
export const superAdminAPI = {
  getPlatformStats: async () =>
    ok({
      totalOrganizations: store.organizations.length,
      totalUsers: store.users.length,
      totalEmployees: store.users.filter((u) => u.employeeProfile).length,
      totalCandidates: store.users.filter((u) => u.role === 'CANDIDATE').length,
      totalJobPosts: store.jobs.length,
      totalAiRequests: 1240,
      revenueMetrics: { mrr: 6230, arr: 74760, newOrgsThisMonth: 3, momGrowth: 14.5 },
    }),
  getSystemHealth: async () => ok({ status: 'Healthy', uptime: '99.98%', mode: 'Frontend UI Mode' }),
  getAnalytics: async () => ok({ revenueTrend: [], tenantGrowth: [], activeUsers: store.users.length }),
  exportAnalytics: async () => okRaw(new Blob([JSON.stringify({ organizations: store.organizations }, null, 2)], { type: 'application/json' })),

  getAllOrganizations: async () => ok(store.organizations),
  createOrganization: async (data) => {
    const org = { id: makeId('org'), status: 'ACTIVE', createdAt: new Date().toISOString(), ...data };
    store.organizations.unshift(org);
    return ok(org);
  },
  provisionOrganization: (data) => superAdminAPI.createOrganization(data),
  getOrganizationDetails: async (id) => ok(store.organizations.find((o) => o.id === id) || store.organizations[0]),
  updateOrganization: async (id, data) => {
    store.organizations = store.organizations.map((o) => (o.id === id ? { ...o, ...data } : o));
    return ok(store.organizations.find((o) => o.id === id));
  },
  deleteOrganization: async (id) => {
    store.organizations = store.organizations.filter((o) => o.id !== id);
    return ok({ deleted: true });
  },
  suspendOrganization: (id) => superAdminAPI.updateOrganization(id, { status: 'SUSPENDED' }),
  activateOrganization: (id) => superAdminAPI.updateOrganization(id, { status: 'ACTIVE' }),
  getOrgSubscriptions: async () => ok(store.pricingPlans),
  getOrgSetupProgress: async () => ok({ completed: 4, total: 4 }),
  resendOrgInvitation: async () => ok({ resent: true }),
  createAdminForOrg: async (_orgId, data) => adminAPI.createUser({ ...data, role: 'ADMIN' }),

  getAllPlatformUsers: async () => ok(store.users),
  createUser: (data) => adminAPI.createUser(data),
  updateUser: (id, data) => adminAPI.updateUser(id, data),
  deleteUser: (id) => adminAPI.deleteUser(id),
  changeAnyUserRole: (id, data) => adminAPI.changeUserRole(id, data),
  revokeAnyUserRole: (id) => adminAPI.revokeUserRole(id),
  toggleAnyUserActive: (id) => adminAPI.toggleUserActive(id),
  sendPasswordReset: async () => ok({ sent: true }),
  resetUserPassword: async () => ok({ reset: true }),

  getAllPlatformDepartments: async () => ok(store.departments),
  createPlatformDepartment: (data) => adminAPI.createDepartment(data),
  updatePlatformDepartment: (id, data) => adminAPI.updateDepartment(id, data),
  deletePlatformDepartment: (id) => adminAPI.deleteDepartment(id),

  getPlatformAuditLogs: async () => ok(store.auditLogs),

  getPayrollHistory: async () => ok(store.payrollSnapshots),
  getPayrollSettings: async () => ok({ payDay: 28, currency: 'USD', autoApprove: false }),
  updatePayrollSettings: async (data) => ok(data),
  createPayslip: async (data) => hrAPI.runPayroll(data),
  generatePayroll: async () => ok(store.payrollSnapshots),
  updatePayslip: async (id, data) => {
    store.payrollSnapshots = store.payrollSnapshots.map((p) => (p.id === id ? { ...p, ...data } : p));
    return ok(store.payrollSnapshots.find((p) => p.id === id));
  },
  deletePayslip: async (id) => {
    store.payrollSnapshots = store.payrollSnapshots.filter((p) => p.id !== id);
    return ok({ deleted: true });
  },
  bulkApprovePayslips: async () => ok({ approved: true }),

  getAdminPricingPlans: async () => ok(store.pricingPlans),
  createPricingPlan: async (data) => {
    const plan = { id: makeId('plan'), isActive: true, displayOrder: store.pricingPlans.length + 1, ...data };
    store.pricingPlans.push(plan);
    return ok(plan);
  },
  updatePricingPlan: async (id, data) => {
    store.pricingPlans = store.pricingPlans.map((p) => (p.id === id ? { ...p, ...data } : p));
    return ok(store.pricingPlans.find((p) => p.id === id));
  },
  deletePricingPlan: async (id) => {
    store.pricingPlans = store.pricingPlans.filter((p) => p.id !== id);
    return ok({ deleted: true });
  },
  togglePricingPlanStatus: async (id) => {
    store.pricingPlans = store.pricingPlans.map((p) => (p.id === id ? { ...p, isActive: !p.isActive } : p));
    return ok(store.pricingPlans.find((p) => p.id === id));
  },
  reorderPricingPlans: async () => ok(store.pricingPlans),

  getSystemSettings: async () => ok(readStoredSettings()),
  updateSystemSettings: async (data) => settingsAPI.updateSettings(data),
  resetSystemSettings: async () => adminAPI.resetSettings(),
  updateOrgSubscription: (id, data) => superAdminAPI.updateOrganization(id, data),

  getGlobalUsage: async () =>
    ok({
      summary: {
        totalOrganizations: store.organizations.length,
        activeOrganizations: store.organizations.filter((o) => o.status === 'ACTIVE').length,
        trialOrganizations: store.organizations.filter((o) => o.status === 'TRIAL').length,
        suspendedOrganizations: store.organizations.filter((o) => o.status === 'SUSPENDED').length,
        totalUsers: store.users.length,
        totalEmployees: store.users.filter((u) => u.employeeProfile).length,
        totalAllocatedSeats: 500,
        totalStorageUsedGB: 2.4,
        totalMaxStorageGB: 100,
        totalAiRequests: 1240,
      },
    }),
  getPlatformFeatures: async () =>
    ok({
      features: ALL_FEATURES,
      plans: store.featurePlans,
      plansList: store.pricingPlans.map((p) => ({ id: p.id, name: p.name })),
    }),
  updatePlatformFeatures: async (data) => {
    if (data?.plans) store.featurePlans = data.plans;
    return ok({ updated: true });
  },
  togglePlatformFeature: async ({ planName, featureId, enabled }) => {
    const current = store.featurePlans[planName] || [];
    store.featurePlans[planName] = enabled
      ? Array.from(new Set([...current, featureId]))
      : current.filter((id) => id !== featureId);
    return ok({ updated: true });
  },
  aiAnalytics: (query) => employeeAPI.aiAnalytics(query),
};

// ============================================================
// CANDIDATE APIs
// ============================================================
export const candidateAPI = {
  getAvailableJobs: async () => ok(store.jobs),
  applyToJob: async (jobId, data) => {
    const app = { id: makeId('app'), jobId, jobPost: store.jobs.find((j) => j.id === jobId) || store.jobs[0], status: 'Under Review', appliedAt: new Date().toISOString(), ...data };
    store.applications.unshift(app);
    return ok(app);
  },
  getMyApplications: async () => ok(store.applications),
  withdrawApplication: async (appId) => {
    store.applications = store.applications.filter((a) => a.id !== appId);
    return ok({ withdrawn: true });
  },
  getCandidateProfile: async () => {
    const cand = store.users.find((u) => u.role === 'CANDIDATE');
    return ok({ ...(cand?.candidateProfile || {}), user: cand });
  },
  updateCandidateProfile: async (data) => ok(data),
  getSettings: async () => ok(readStoredSettings()),
  updateSettings: async (data) => settingsAPI.updateSettings(data),
  getDashboardStats: async () =>
    ok({
      applicationCount: store.applications.length,
      upcomingInterviewCount: store.interviews.length,
      offerCount: store.offers.length,
      profileCompletion: 85,
      completedSections: 5,
      totalSections: 6,
    }),
  toggleSaveJob: async () => ok({ saved: true }),
  getSavedJobs: async () => ok([]),

  getOffers: async () => ok(store.offers),
  respondToOffer: async (id, data) => {
    store.offers = store.offers.map((o) => (o.id === id ? { ...o, ...data } : o));
    return ok(store.offers.find((o) => o.id === id));
  },
  aiBuildResume: (details) => employeeAPI.aiBuildResume(details),
  getIndustryProfiles: async () => ok(['Software Engineering', 'Product Design', 'Human Resources', 'Data & AI']),
  analyzeResumeScore: async () => ok({ score: 88, strengths: ['Clear structure', 'Relevant skills'], improvements: ['Add measurable KPIs'] }),
  getResumeScoreHistory: async () => ok([]),
  clearResumeScoreHistory: async () => ok({ cleared: true }),
  getInterviews: async () => ok(store.interviews),
  rescheduleInterview: async (id, data) => hrAPI.updateInterview(id, data),
  cancelInterview: async (id) => hrAPI.updateInterview(id, { status: 'Cancelled' }),
  getChecklist: async () => ok([]),
  updateChecklist: async (checklist) => ok(checklist),
};

// ============================================================
// GLOBAL SETTINGS, NOTIFICATIONS, REIMBURSEMENTS, PUBLIC
// ============================================================
export const settingsAPI = {
  getSettings: async () => ok(readStoredSettings()),
  updateSettings: async (data) => {
    const merged = { ...readStoredSettings(), ...(data || {}) };
    try {
      localStorage.setItem('hcm_settings', JSON.stringify(merged));
    } catch {
      // ignore
    }
    return ok(merged, { message: 'Settings updated locally.' });
  },
};

export const notificationAPI = {
  getNotifications: async () => {
    const unreadCount = store.notifications.filter((n) => !n.isRead).length;
    return ok(store.notifications, { unreadCount });
  },
  markAsRead: async (id) => {
    store.notifications = store.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    return ok({ read: true });
  },
  markAllAsRead: async () => {
    store.notifications = store.notifications.map((n) => ({ ...n, isRead: true }));
    return ok({ readAll: true });
  },
  deleteNotification: async (id) => {
    store.notifications = store.notifications.filter((n) => n.id !== id);
    return ok({ deleted: true });
  },
  clearAllNotifications: async () => {
    store.notifications = [];
    return ok({ cleared: true });
  },
};

export const reimbursementAPI = {
  getFinalApprovals: async () => ok(store.reimbursements),
  reviewFinalApproval: async (id, data) => managerAPI.reviewManagerReimbursement(id, data),
  processPayment: async (id) => managerAPI.reviewManagerReimbursement(id, { status: 'Paid' }),
};

export const publicAPI = {
  bookDemo: async (data) => ok({ id: makeId('demo'), ...data }),
  submitContact: async (data) => ok({ id: makeId('contact'), ...data }),
  submitCareerApplication: async (data) => ok({ id: makeId('apply'), aiScore: 89, ...data }),
  getAvailableJobs: async () => ok(store.jobs),
  getPlatformStats: async () =>
    ok({
      activeLives: 412,
      growth: 18.2,
      avgAttendance: 96.8,
      totalDisbursed: 412.5,
      taxesAndContributions: 84.2,
      wellnessBudget: 12.4,
      heatmap: [],
      recruitmentInsight: 'AI scanned 48 candidate resumes. Identified top candidates in Engineering & Operations.',
    }),
  getPricingPlans: async () => ok(store.pricingPlans),
  registerOrganization: async (data) => ok({ id: makeId('org'), ...data }),
  setupPassword: async () => ok({ updated: true }),
  validateInvitation: async () => ok({ email: 'admin@hcm.ai', organizationName: 'Acme Global Corp' }),
};

// ============================================================
// UPLOAD, BACKUP, GOOGLE DRIVE, PAYROLL CONFIG, WORKFLOWS, AI
// ============================================================
export const uploadAPI = {
  uploadImage: async (file) => ok({ url: await fileToDataUrl(file), publicId: makeId('img'), provider: 'local-ui' }),
  uploadImageFile: (file) => uploadAPI.uploadImage(file),
  uploadDocument: async (file) => ok({ url: await fileToDataUrl(file), fileId: makeId('doc'), provider: 'local-ui' }),
  uploadDocumentFile: (file) => uploadAPI.uploadDocument(file),
  uploadAuto: async (file) => ok({ url: await fileToDataUrl(file), fileId: makeId('file'), provider: 'local-ui' }),
  uploadFile: (file) => uploadAPI.uploadAuto(file),
};

export const backupAPI = {
  getModules: async () => ok([]),
  getOverview: async () => ok(null),
  getBackups: async () => ok(store.backups),
  createBackup: async (data) => {
    const bk = {
      id: makeId('bk'),
      organizationId: 'org-1',
      status: 'COMPLETED',
      fileSize: 2450000,
      checksumSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      storageProvider: 'LOCAL',
      createdAt: new Date().toISOString(),
      ...data,
    };
    store.backups.unshift(bk);
    return ok(bk);
  },
  getStatus: async (id) => ok(store.backups.find((b) => b.id === id) || { status: 'COMPLETED' }),
  deleteBackup: async (id) => {
    store.backups = store.backups.filter((b) => b.id !== id);
    return ok({ deleted: true });
  },
  sendEmail: async () => ok({ sent: true }),
  saveToGoogleDrive: async () => ok({ saved: true }),
  downloadBackupUrl: (id) => `#local-backup-${id}`,
};

export const googleDriveAPI = {
  getStatus: async () => ok({ isConnected: false, accountEmail: null }),
  getConnectUrl: async () => ok({ url: '' }),
  disconnect: async () => ok({ disconnected: true }),
};

export const payrollConfigAPI = {
  getStructures: async () => ok(store.salaryStructures),
  createStructure: async (data) => {
    const s = { id: makeId('struct'), ...data };
    store.salaryStructures.push(s);
    return ok(s);
  },
  updateStructure: async (id, data) => {
    store.salaryStructures = store.salaryStructures.map((s) => (s.id === id ? { ...s, ...data } : s));
    return ok(store.salaryStructures.find((s) => s.id === id));
  },
  deleteStructure: async (id) => {
    store.salaryStructures = store.salaryStructures.filter((s) => s.id !== id);
    return ok({ deleted: true });
  },
  setDefaultStructure: async (id) => {
    store.salaryStructures = store.salaryStructures.map((s) => ({ ...s, isDefault: s.id === id }));
    return ok({ updated: true });
  },

  getComponents: async () => okRaw(store.salaryComponents),
  createComponent: async (data) => {
    const c = { id: makeId('comp'), ...data };
    store.salaryComponents.push(c);
    return ok(c);
  },
  updateComponent: async (id, data) => {
    store.salaryComponents = store.salaryComponents.map((c) => (c.id === id ? { ...c, ...data } : c));
    return ok(store.salaryComponents.find((c) => c.id === id));
  },
  deleteComponent: async (id) => {
    store.salaryComponents = store.salaryComponents.filter((c) => c.id !== id);
    return ok({ deleted: true });
  },

  getDeductions: async () => okRaw(store.deductions),
  createDeduction: async (data) => {
    const d = { id: makeId('ded'), ...data };
    store.deductions.push(d);
    return ok(d);
  },
  updateDeduction: async (id, data) => {
    store.deductions = store.deductions.map((d) => (d.id === id ? { ...d, ...data } : d));
    return ok(store.deductions.find((d) => d.id === id));
  },
  deleteDeduction: async (id) => {
    store.deductions = store.deductions.filter((d) => d.id !== id);
    return ok({ deleted: true });
  },

  getTaxes: async () => ok(store.taxes),
  createTax: async (data) => {
    const t = { id: makeId('tax'), ...data };
    store.taxes.push(t);
    return ok(t);
  },
  updateTax: async (id, data) => {
    store.taxes = store.taxes.map((t) => (t.id === id ? { ...t, ...data } : t));
    return ok(store.taxes.find((t) => t.id === id));
  },
  deleteTax: async (id) => {
    store.taxes = store.taxes.filter((t) => t.id !== id);
    return ok({ deleted: true });
  },
};

export const approvalWorkflowAPI = {
  getWorkflows: async () => ok(store.workflows),
  getWorkflowByModule: async (module) => ok(store.workflows.find((w) => w.module === module) || null),
  createWorkflow: async (data) => {
    const wf = { id: makeId('wf'), version: 1, isActive: true, status: 'ACTIVE', createdAt: new Date().toISOString(), ...data };
    store.workflows.unshift(wf);
    return ok(wf);
  },
  updateWorkflow: async (id, data) => {
    store.workflows = store.workflows.map((w) => (w.id === id ? { ...w, ...data, version: (w.version || 1) + 1 } : w));
    return ok(store.workflows.find((w) => w.id === id));
  },
  toggleStatus: async (id, isActive, status) => approvalWorkflowAPI.updateWorkflow(id, { isActive, status }),
  archiveWorkflow: async (id) => approvalWorkflowAPI.updateWorkflow(id, { isActive: false, status: 'ARCHIVED' }),
  unarchiveWorkflow: async (id) => approvalWorkflowAPI.updateWorkflow(id, { isActive: true, status: 'ACTIVE' }),
  hardDeleteWorkflow: async (id) => {
    store.workflows = store.workflows.filter((w) => w.id !== id);
    return ok({ deleted: true });
  },
  getTimeline: async () => ok([]),
  getCurrentStep: async () => ok(null),
  approveEntity: async () => ok({ approved: true }),
  rejectEntity: async () => ok({ rejected: true }),
};

export const aiCopilotAPI = {
  chat: ({ message }) => employeeAPI.aiCopilotChat(message),
  getHistory: async () => ok([]),
  getSuggestions: async () => ok([]),
};

export default API;
