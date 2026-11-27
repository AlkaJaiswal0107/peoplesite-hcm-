// ============================================================
// Pure Frontend In-Memory Mock Store (No Backend / No DB)
// ============================================================

import { ROLE_MODULES } from './permissionsConfig';

const nowIso = () => new Date().toISOString();
const dayOffsetIso = (days) => new Date(Date.now() + days * 86400000).toISOString();

const DEMO_PHOTO_PROOF_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="220" viewBox="0 0 320 220"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="100%" stop-color="#1e293b"/></linearGradient></defs><rect width="320" height="220" rx="16" fill="url(#g)"/><circle cx="160" cy="86" r="34" fill="#334155"/><path d="M100 185c0-33 27-55 60-55s60 22 60 55" fill="#334155"/><rect x="16" y="16" width="118" height="24" rx="12" fill="#10b981" fill-opacity="0.2" stroke="#10b981"/><text x="28" y="32" fill="#6ee7b7" font-family="Arial,sans-serif" font-size="11" font-weight="bold">GEO VERIFIED</text><text x="16" y="206" fill="#94a3b8" font-family="monospace" font-size="10">GPS: 37.7749, -122.4194</text></svg>`
  );

export const buildRolePermissions = (role) => {
  const upper = (role || 'ADMIN').toUpperCase();
  if (upper === 'SUPERADMIN' || upper === 'ADMIN') return 'FULL_ACCESS';
  const modules = ROLE_MODULES[upper] || ROLE_MODULES.EMPLOYEE;
  const perms = {};
  modules.forEach((m) => {
    perms[m.id] = ['view', 'create', 'edit', 'delete', 'approve', 'manage'];
  });
  return perms;
};

export const ALL_FEATURES = [
  { id: 'attendance_leave', name: 'Attendance & Leave', category: 'Time', description: 'App-based clock in/out with geofence, GPS, photo proof, and leave approvals' },
  { id: 'shifts_calendars', name: 'Shifts & Calendars', category: 'Time', description: 'Manage shift schedules and overtime policies' },
  { id: 'performance_kpi', name: 'Performance & KPI', category: 'Performance', description: 'OKRs, KPI tracking, and review cycles' },
  { id: 'approval_workflows', name: 'Approval Workflows', category: 'Automation', description: 'Multi-stage approval routing workflows' },
  { id: 'documents_vault', name: 'Documents Vault', category: 'Documents', description: 'Secure employee document storage and categories' },
  { id: 'support_tickets', name: 'Support Tickets', category: 'Support', description: 'Internal HR help desk and messaging' },
  { id: 'offboarding_exit', name: 'Offboarding & Exit', category: 'Lifecycle', description: 'Resignations, exit clearance, and offboarding' },
  { id: 'advanced_reports', name: 'Advanced Reports', category: 'Analytics', description: 'Custom report builder and exports' },
  { id: 'audit_compliance', name: 'Audit & Compliance', category: 'Security', description: 'Audit trail logs and policy acknowledgements' },
  { id: 'backup_center', name: 'Backup Center', category: 'Security', description: 'Data exports and local archive snapshots' },
];

export const DEFAULT_EMPLOYEE_FIELD_CONFIG = {
  name: true,
  email: true,
  empId: true,
  phone: false,
  designation: false,
  department: true,
  location: true,
  documents: false,
  joinDate: false,
  empType: false,
  address: false,
  city: false,
  country: false,
};

export const DEFAULT_CUSTOM_FIELDS = [
  { id: 'cf_badge', key: 'siteBadgeNumber', label: 'Site Badge / Access ID', type: 'text', required: false, options: [] },
  { id: 'cf_emerg', key: 'emergencyContactName', label: 'Emergency Contact', type: 'text', required: false, options: [] },
];

export const createInitialMockStore = () => {
  const departments = [
    { id: 'dept-1', name: 'Management', code: 'MGT', head: 'John Wick', description: 'Executive & Operations', color: '#4f46e5', status: 'Active', _count: { employees: 1 } },
    { id: 'dept-2', name: 'Human Resources', code: 'HR', head: 'Sarah Connor', description: 'People Operations & Compliance', color: '#0ea5e9', status: 'Active', _count: { employees: 1 } },
    { id: 'dept-3', name: 'Field Operations', code: 'OPS', head: 'Alice Cooper', description: 'On-site Client Manpower & Delivery', color: '#10b981', status: 'Active', _count: { employees: 2 } },
    { id: 'dept-4', name: 'Technical Support', code: 'SUP', head: 'David Miller', description: 'Client Site Technical Staff', color: '#8b5cf6', status: 'Active', _count: { employees: 1 } },
  ];

  const locations = [
    {
      id: 'loc-1',
      name: 'Downtown Client Hub',
      code: 'LOC-DCH',
      head: 'John Wick',
      address: '100 Pine Street, Suite 400',
      city: 'San Francisco',
      state: 'CA',
      country: 'United States',
      latitude: 37.7749,
      longitude: -122.4194,
      geofenceRadiusMeters: 250,
      color: '#4f46e5',
      status: 'Active',
      description: 'Primary corporate client deployment site in downtown district.',
    },
    {
      id: 'loc-2',
      name: 'North Industrial Park',
      code: 'LOC-NIP',
      head: 'Alice Cooper',
      address: '450 Harbor Logistics Way',
      city: 'Oakland',
      state: 'CA',
      country: 'United States',
      latitude: 37.8044,
      longitude: -122.2712,
      geofenceRadiusMeters: 300,
      color: '#10b981',
      status: 'Active',
      description: 'Warehouse & industrial manpower client site.',
    },
    {
      id: 'loc-3',
      name: 'East Logistics Center',
      code: 'LOC-ELC',
      head: 'Sarah Connor',
      address: '890 Bayshore Blvd',
      city: 'San Jose',
      state: 'CA',
      country: 'United States',
      latitude: 37.3382,
      longitude: -121.8863,
      geofenceRadiusMeters: 200,
      color: '#0ea5e9',
      status: 'Active',
      description: 'Regional distribution & field operations facility.',
    },
  ];

  const users = [
    {
      id: 'usr_superadmin',
      email: 'superadmin@hcm.ai',
      role: 'SUPERADMIN',
      isActive: true,
      status: 'Active',
      name: 'Platform SuperAdmin',
      location: 'Downtown Client Hub',
      locationId: 'loc-1',
      documents: [],
      customFields: {},
      createdAt: dayOffsetIso(-180),
      lastLoginAt: nowIso(),
      organization: { id: 'org-1', name: 'PeopleSite', logoUrl: null },
      employeeProfile: {
        id: 'emp_000',
        employeeId: 'SA-001',
        fullName: 'Platform SuperAdmin',
        phone: '9876543200',
        designation: 'Platform Architect',
        joiningDate: dayOffsetIso(-180),
        employmentType: 'Full-time',
        department: departments[0],
        location: 'Downtown Client Hub',
        locationId: 'loc-1',
      },
    },
    {
      id: 'usr_emp_001',
      email: 'admin@hcm.ai',
      role: 'ADMIN',
      isActive: true,
      status: 'Active',
      name: 'John Wick',
      location: 'Downtown Client Hub',
      locationId: 'loc-1',
      documents: [
        { id: 'udoc-1', name: 'Employment_Contract_JW.pdf', category: 'Contract', size: '420 KB', uploadedAt: dayOffsetIso(-140), url: '' },
      ],
      customFields: { siteBadgeNumber: 'BDG-1001', emergencyContactName: 'Helen Wick' },
      createdAt: dayOffsetIso(-150),
      lastLoginAt: nowIso(),
      organization: { id: 'org-1', name: 'PeopleSite', logoUrl: null },
      employeeProfile: {
        id: 'emp_001',
        employeeId: 'EMP-001',
        fullName: 'John Wick',
        phone: '9876543210',
        designation: 'Operations Director',
        joiningDate: dayOffsetIso(-150),
        employmentType: 'Full-time',
        department: departments[0],
        location: 'Downtown Client Hub',
        locationId: 'loc-1',
        shiftId: 'shift-1',
        overtimePolicyId: 'ot-1',
      },
    },
    {
      id: 'usr_emp_002',
      email: 'hr@hcm.ai',
      role: 'HR',
      isActive: true,
      status: 'Active',
      name: 'Sarah Connor',
      location: 'East Logistics Center',
      locationId: 'loc-3',
      documents: [
        { id: 'udoc-2', name: 'ID_Verification_SC.pdf', category: 'Identification', size: '310 KB', uploadedAt: dayOffsetIso(-130), url: '' },
      ],
      customFields: { siteBadgeNumber: 'BDG-1002', emergencyContactName: 'Kyle Reese' },
      createdAt: dayOffsetIso(-140),
      lastLoginAt: nowIso(),
      organization: { id: 'org-1', name: 'PeopleSite', logoUrl: null },
      employeeProfile: {
        id: 'emp_002',
        employeeId: 'EMP-002',
        fullName: 'Sarah Connor',
        phone: '9876543211',
        designation: 'HR Operations Manager',
        joiningDate: dayOffsetIso(-140),
        employmentType: 'Full-time',
        department: departments[1],
        location: 'East Logistics Center',
        locationId: 'loc-3',
        shiftId: 'shift-1',
        overtimePolicyId: 'ot-1',
      },
    },
    {
      id: 'usr_emp_003',
      email: 'manager@hcm.ai',
      role: 'MANAGER',
      isActive: true,
      status: 'Active',
      name: 'Alice Cooper',
      location: 'North Industrial Park',
      locationId: 'loc-2',
      documents: [
        { id: 'udoc-3', name: 'Site_Safety_Cert_AC.pdf', category: 'Certification', size: '515 KB', uploadedAt: dayOffsetIso(-100), url: '' },
      ],
      customFields: { siteBadgeNumber: 'BDG-1003', emergencyContactName: 'Sam Cooper' },
      createdAt: dayOffsetIso(-120),
      lastLoginAt: nowIso(),
      organization: { id: 'org-1', name: 'PeopleSite', logoUrl: null },
      employeeProfile: {
        id: 'emp_003',
        employeeId: 'EMP-003',
        fullName: 'Alice Cooper',
        phone: '9876543212',
        designation: 'Site Operations Supervisor',
        joiningDate: dayOffsetIso(-120),
        employmentType: 'Full-time',
        department: departments[2],
        location: 'North Industrial Park',
        locationId: 'loc-2',
        shiftId: 'shift-1',
        overtimePolicyId: 'ot-1',
      },
    },
    {
      id: 'usr_emp_004',
      email: 'employee@hcm.ai',
      role: 'EMPLOYEE',
      isActive: true,
      status: 'Active',
      name: 'Bob Marley',
      location: 'Downtown Client Hub',
      locationId: 'loc-1',
      documents: [
        { id: 'udoc-4', name: 'National_ID_BM.pdf', category: 'Identification', size: '280 KB', uploadedAt: dayOffsetIso(-80), url: '' },
        { id: 'udoc-5', name: 'Deployment_Agreement_BM.pdf', category: 'Contract', size: '390 KB', uploadedAt: dayOffsetIso(-80), url: '' },
      ],
      customFields: { siteBadgeNumber: 'BDG-1004', emergencyContactName: 'Rita Marley' },
      createdAt: dayOffsetIso(-90),
      lastLoginAt: nowIso(),
      organization: { id: 'org-1', name: 'PeopleSite', logoUrl: null },
      employeeProfile: {
        id: 'emp_004',
        employeeId: 'EMP-004',
        fullName: 'Bob Marley',
        phone: '9876543213',
        designation: 'Field Operations Associate',
        joiningDate: dayOffsetIso(-90),
        employmentType: 'Full-time',
        department: departments[2],
        location: 'Downtown Client Hub',
        locationId: 'loc-1',
        manager: { fullName: 'Alice Cooper' },
        shiftId: 'shift-1',
        overtimePolicyId: 'ot-1',
      },
    },
    {
      id: 'usr_emp_005',
      email: 'david.miller@hcm.ai',
      role: 'EMPLOYEE',
      isActive: true,
      status: 'Active',
      name: 'David Miller',
      location: 'North Industrial Park',
      locationId: 'loc-2',
      documents: [],
      customFields: { siteBadgeNumber: 'BDG-1005', emergencyContactName: 'Claire Miller' },
      createdAt: dayOffsetIso(-60),
      lastLoginAt: nowIso(),
      organization: { id: 'org-1', name: 'PeopleSite', logoUrl: null },
      employeeProfile: {
        id: 'emp_005',
        employeeId: 'EMP-005',
        fullName: 'David Miller',
        phone: '9876543214',
        designation: 'Site Technician',
        joiningDate: dayOffsetIso(-60),
        employmentType: 'Full-time',
        department: departments[3],
        location: 'North Industrial Park',
        locationId: 'loc-2',
        manager: { fullName: 'Alice Cooper' },
        shiftId: 'shift-1',
        overtimePolicyId: 'ot-1',
      },
    },
  ];

  const todayDate = new Date();
  const todayStr = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
  const makeTodayTime = (hh, mm) => new Date(`${todayStr}T${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:00`).toISOString();

  const attendanceLogs = [
    {
      id: 'att-1',
      userId: 'usr_emp_001',
      date: todayStr,
      clockIn: makeTodayTime(8, 55),
      clockOut: null,
      status: 'Present',
      mode: 'App Geo Check-in',
      location: 'Downtown Client Hub',
      locationId: 'loc-1',
      latitude: 37.7751,
      longitude: -122.4192,
      geofenceStatus: 'Inside Geofence',
      geofenceDistanceMeters: 28,
      photoProof: DEMO_PHOTO_PROOF_SVG,
      timestamp: makeTodayTime(8, 55),
    },
    {
      id: 'att-2',
      userId: 'usr_emp_003',
      date: todayStr,
      clockIn: makeTodayTime(9, 18),
      clockOut: null,
      status: 'Late',
      mode: 'App Geo Check-in',
      location: 'North Industrial Park',
      locationId: 'loc-2',
      latitude: 37.8049,
      longitude: -122.2715,
      geofenceStatus: 'Inside Geofence',
      geofenceDistanceMeters: 62,
      photoProof: DEMO_PHOTO_PROOF_SVG,
      timestamp: makeTodayTime(9, 18),
    },
    {
      id: 'att-3',
      userId: 'usr_emp_002',
      date: todayStr,
      clockIn: makeTodayTime(9, 2),
      clockOut: null,
      status: 'Present',
      mode: 'App Geo Check-in',
      location: 'East Logistics Center',
      locationId: 'loc-3',
      latitude: 37.3385,
      longitude: -121.8861,
      geofenceStatus: 'Inside Geofence',
      geofenceDistanceMeters: 38,
      photoProof: DEMO_PHOTO_PROOF_SVG,
      timestamp: makeTodayTime(9, 2),
    },
    {
      id: 'att-4',
      userId: 'usr_emp_005',
      date: todayStr,
      clockIn: makeTodayTime(9, 5),
      clockOut: null,
      status: 'Present',
      mode: 'App Geo Check-in',
      location: 'North Industrial Park',
      locationId: 'loc-2',
      latitude: 37.8082,
      longitude: -122.2759,
      geofenceStatus: 'Outside Geofence',
      geofenceDistanceMeters: 590,
      photoProof: DEMO_PHOTO_PROOF_SVG,
      timestamp: makeTodayTime(9, 5),
    },
  ];

  const pricingPlans = [
    {
      id: 'plan-enterprise',
      name: 'Enterprise',
      description: 'Complete manpower operations, geo-fenced attendance, and document vault.',
      monthlyPrice: 0,
      yearlyPrice: 0,
      currency: 'USD',
      billingCycle: 'Both',
      trialDays: 30,
      maxEmployees: 5000,
      maxAdmins: 50,
      storageLimit: 500,
      aiCredits: 10000,
      supportLevel: 'Dedicated 24/7',
      buttonText: 'Get Started',
      buttonLink: '/login',
      isPopular: true,
      isActive: true,
      displayOrder: 1,
      features: ['Location & Site Deployment', 'Geo-Tagged Attendance & Photo Proof', 'Employee Document Storage', 'Custom Employee Fields'],
      entitlements: ALL_FEATURES.map((f) => f.id),
      _count: { organizations: 1 },
    },
  ];

  const organizations = [
    {
      id: 'org-1',
      name: 'PeopleSite',
      industry: 'Manpower & Workforce Services',
      companySize: '100-500',
      country: 'United States',
      status: 'ACTIVE',
      plan: 'Enterprise',
      pricingPlan: pricingPlans[0],
      createdAt: dayOffsetIso(-150),
      setupComplete: true,
      _count: { users: users.length, employees: 5 },
    },
  ];

  const shifts = [
    { id: 'shift-1', name: 'General Day Shift', startTime: '09:00', endTime: '18:00', breakDurationMin: 60, workingHoursMin: 480, graceInMin: 15, graceOutMin: 15, isDefault: true },
    { id: 'shift-2', name: 'Early Site Shift', startTime: '07:00', endTime: '16:00', breakDurationMin: 60, workingHoursMin: 480, graceInMin: 15, graceOutMin: 15, isDefault: false },
  ];

  const overtimePolicies = [
    { id: 'ot-1', name: 'Standard Overtime Policy', minOvertimeMin: 30, maxOvertimeMin: 240, weekdayMultiplier: 1.5, weekendMultiplier: 2.0, holidayMultiplier: 2.5, isDefault: true },
  ];

  const calendars = [
    { id: 'cal-1', name: 'Standard 5-Day Workweek', weekendDays: ['Saturday', 'Sunday'], isDefault: true, assignments: [] },
  ];

  const roles = [
    { id: 'role-admin', name: 'Admin', description: 'Organization Administrator (Full Access)', permissions: buildRolePermissions('ADMIN'), isSystem: true },
    { id: 'role-hr', name: 'HR Manager', description: 'HR Operations & Employee Docs', permissions: buildRolePermissions('HR'), isSystem: true },
    { id: 'role-manager', name: 'Manager', description: 'Site Supervisor & Approvals', permissions: buildRolePermissions('MANAGER'), isSystem: true },
    { id: 'role-employee', name: 'Employee', description: 'Field Staff Self-Service', permissions: buildRolePermissions('EMPLOYEE'), isSystem: true },
  ];

  const policies = [
    { id: 'pol-1', title: 'Site Safety & Attendance Policy', category: 'Operations', version: '2.1', effectiveDate: '2026-01-01', status: 'Active', acknowledged: false, mandatory: true, summary: 'Guidelines for on-site geo-tagged check-ins, safety gear, and shift punctuality.' },
    { id: 'pol-2', title: 'Information Security & Data Privacy', category: 'Security', version: '1.4', effectiveDate: '2026-02-15', status: 'Active', acknowledged: true, mandatory: true, summary: 'Guidelines for client site confidentiality and employee document security.' },
  ];

  const leaves = [
    {
      id: 'lv-1',
      userId: 'usr_emp_004',
      leaveType: 'Annual Leave',
      startDate: dayOffsetIso(5),
      endDate: dayOffsetIso(7),
      totalDays: 3,
      reason: 'Family travel',
      status: 'PENDING',
      user: { employeeProfile: { fullName: 'Bob Marley' }, email: 'employee@hcm.ai' },
    },
  ];

  const tasks = [
    { id: 'tsk-1', title: 'Complete Downtown Site Audit', priority: 'High', status: 'In Progress', dueDate: dayOffsetIso(4), assigneeName: 'Bob Marley', assigneeId: 'emp_004' },
    { id: 'tsk-2', title: 'Submit Monthly Safety Checklist', priority: 'Medium', status: 'Pending', dueDate: dayOffsetIso(7), assigneeName: 'David Miller', assigneeId: 'emp_005' },
  ];

  const tickets = [
    {
      id: 'tkt-1',
      subject: 'Site access badge replacement',
      category: 'Operations',
      priority: 'Medium',
      status: 'Open',
      createdAt: dayOffsetIso(-2),
      createdBy: { fullName: 'Bob Marley', email: 'employee@hcm.ai' },
      messages: [
        { id: 'msg-1', senderName: 'Bob Marley', senderRole: 'EMPLOYEE', text: 'Hi HR, my Downtown Client Hub badge needs replacement.', createdAt: dayOffsetIso(-2) },
      ],
    },
  ];

  const workflows = [
    {
      id: 'wf-1',
      name: 'Standard Leave Approval',
      module: 'LeaveRequest',
      isActive: true,
      status: 'ACTIVE',
      version: 1,
      steps: [
        { stepOrder: 1, approverRole: 'MANAGER', name: 'Site Supervisor Review' },
        { stepOrder: 2, approverRole: 'HR', name: 'HR Final Confirmation' },
      ],
      createdAt: dayOffsetIso(-30),
    },
  ];

  const notifications = [
    { id: 'notif-1', title: 'Attendance Geo-Check Active', message: 'App-based geo-tag and photo proof attendance is enabled.', isRead: false, createdAt: nowIso() },
  ];

  const auditLogs = [
    { id: 'log-1', action: 'LOCATION_GEOFENCE_ENABLED', module: 'Locations', level: 'INFO', actor: 'John Wick', details: 'Enabled geofence radius on 3 client deployment sites', createdAt: nowIso() },
    { id: 'log-2', action: 'EMPLOYEE_DOCS_CONFIGURED', module: 'Users', level: 'SUCCESS', actor: 'John Wick', details: 'Configured required onboarding fields and custom fields', createdAt: dayOffsetIso(-1) },
  ];

  const backups = [
    {
      id: 'bk-2026-11-26-01',
      organizationId: 'org-1',
      type: 'DATA_AND_DOCUMENTS',
      status: 'COMPLETED',
      fileSize: 12454912,
      recordCounts: { users: users.length, locations: locations.length, attendance: attendanceLogs.length },
      includedModules: ['organization', 'users', 'employee_profiles', 'attendance', 'leaves'],
      checksumSha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      storageProvider: 'LOCAL',
      createdAt: dayOffsetIso(-2),
      createdByUser: { email: 'admin@hcm.ai', employeeProfile: { fullName: 'John Wick' } },
    },
  ];

  return {
    departments,
    locations,
    users,
    pricingPlans,
    organizations,
    jobs: [],
    holidays: [],
    shifts,
    overtimePolicies,
    calendars,
    benefits: [],
    salaryComponents: [],
    deductions: [],
    salaryStructures: [],
    taxes: [],
    roles,
    roleHistory: [],
    policies,
    payrollSnapshots: [],
    leaves,
    tasks,
    tickets,
    applications: [],
    interviews: [],
    offers: [],
    onboarding: [
      { id: 'onb-1', name: 'David Miller', email: 'david.miller@hcm.ai', role: 'Site Technician', department: 'Technical Support', location: 'North Industrial Park', joiningDate: dayOffsetIso(-60), status: 'Completed', progress: 100 },
    ],
    exits: [],
    resignations: [],
    reimbursements: [],
    incrementRequests: [],
    workflows,
    notifications,
    auditLogs,
    documents: [
      { id: 'doc-1', name: 'National_ID_BM.pdf', category: 'Identification', size: '280 KB', createdAt: dayOffsetIso(-80), url: '' },
      { id: 'doc-2', name: 'Deployment_Agreement_BM.pdf', category: 'Contracts', size: '390 KB', createdAt: dayOffsetIso(-80), url: '' },
    ],
    announcements: [
      { id: 'ann-1', title: 'Geo-Tagged Attendance Policy Rollout', content: 'All deployed staff should check in using location geo-tagging and photo proof at their assigned client site.', date: dayOffsetIso(-1), author: 'John Wick', category: 'Operations', priority: 'High' },
    ],
    attendanceLogs,
    goals: [
      { id: 'goal-1', title: 'Maintain 98% On-Time Site Check-ins', progress: 85, status: 'On Track', dueDate: dayOffsetIso(14), category: 'Operations', priority: 'High' },
    ],
    skills: [
      { id: 'sk-1', name: 'Site Safety Compliance', level: 92, category: 'Operations' },
    ],
    reviews: [],
    integrations: [],
    aiModules: [],
    aiLogs: [],
    invoices: [],
    backups,
    featurePlans: Object.fromEntries(pricingPlans.map((p) => [p.name, p.entitlements])),
    organization: organizations[0],
  };
};
