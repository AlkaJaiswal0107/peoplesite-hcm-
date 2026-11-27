// Pure frontend mock attendance helpers (no backend API)
const localLogs = [];

export const fetchAttendanceLogs = async (_employeeId) => {
  return { success: true, data: [...localLogs] };
};

export const clockIn = async (payload = {}) => {
  const entry = {
    id: `att_${Date.now()}`,
    clockIn: new Date().toISOString(),
    mode: payload.mode || 'Office',
    status: 'Present',
  };
  localLogs.unshift(entry);
  return { success: true, data: entry };
};

export const clockOut = async () => {
  const latest = localLogs[0];
  if (latest) {
    latest.clockOut = new Date().toISOString();
  }
  return { success: true, data: latest || null };
};
