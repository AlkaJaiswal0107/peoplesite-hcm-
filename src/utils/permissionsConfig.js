// Centralized Permission Configuration for Custom Roles

// Defines all modules available in the system mapped to base roles
export const ROLE_MODULES = {
  SUPERADMIN: [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'organizations', label: 'Organizations' },
    { id: 'users', label: 'Platform Users' },
    { id: 'audit_logs', label: 'System Logs' },
    { id: 'settings', label: 'Platform Settings' },
  ],
  ADMIN: [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'org_setup', label: 'Org Setup' },
    { id: 'departments', label: 'Departments' },
    { id: 'locations', label: 'Locations' },
    { id: 'users', label: 'Employees' },
    { id: 'roles_permissions', label: 'Roles & Permissions' },
    { id: 'shift_management', label: 'Attendance & Shifts' },
    { id: 'overtime_rules', label: 'Overtime Rules' },
    { id: 'compliance', label: 'Compliance' },
    { id: 'resignations', label: 'Resignations' },
    { id: 'reimbursements', label: 'Reimbursements' },
    { id: 'approval_workflows', label: 'Approval Workflows' },
    { id: 'audit_logs', label: 'Audit Logs' },
    { id: 'reports', label: 'Reports' },
    { id: 'settings', label: 'Settings' },
  ],
  HR: [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'onboarding', label: 'Onboarding' },
    { id: 'offboarding_resignations', label: 'Offboarding & Resignations' },
    { id: 'approvals', label: 'Approvals' },
    { id: 'reports', label: 'Reports' },
    { id: 'messages', label: 'Messages' },
  ],
  MANAGER: [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'team_members', label: 'Team Members' },
    { id: 'attendance_review', label: 'Attendance Review' },
    { id: 'leave_approval', label: 'Leave Approval' },
    { id: 'kpi_tracking', label: 'KPI Tracking' },
    { id: 'tasks', label: 'Tasks' },
    { id: 'reviews', label: 'Reviews' },
    { id: 'team_resignations', label: 'Team Resignations' },
    { id: 'reimbursements', label: 'Reimbursements' },
    { id: 'reports', label: 'Reports' },
  ],
  EMPLOYEE: [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'profile', label: 'Profile' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'leave', label: 'Leave' },
    { id: 'documents', label: 'Documents' },
    { id: 'performance', label: 'Performance' },
    { id: 'help_desk', label: 'Help Desk' },
    { id: 'compliance', label: 'Compliance' },
    { id: 'resignation', label: 'Resignation' },
  ],
  CANDIDATE: [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'notifications', label: 'Notifications' },
    { id: 'settings', label: 'Settings' },
  ],
};

// Defines the available actions for specific modules
export const MODULE_ACTIONS = new Proxy({}, {
  get: function () {
    return ['view', 'create', 'edit', 'delete', 'approve', 'manage'];
  }
});

// Permission Dependencies:
export const PERMISSION_DEPENDENCIES = {
  create: ['view'],
  edit: ['view'],
  delete: ['view'],
  approve: ['view'],
  manage: ['view', 'create', 'edit', 'delete', 'approve'],
};

// Safely extracts module actions from an object
export const getActionsForModule = (moduleId) => {
  return MODULE_ACTIONS[moduleId] || ['view', 'create', 'edit', 'delete', 'approve', 'manage'];
};

// Role display labels
export const ROLE_LABELS = {
  SUPERADMIN: 'Super Admin',
  ADMIN: 'Admin',
  HR: 'HR Manager',
  MANAGER: 'Manager',
  EMPLOYEE: 'Employee',
  CANDIDATE: 'Candidate',
};
