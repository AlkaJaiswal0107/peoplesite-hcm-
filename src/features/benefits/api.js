// Pure frontend mock benefits helpers (no backend API)
let localPlans = [
  { id: 'ben_1', name: 'Comprehensive Health Plan', category: 'Health Insurance', provider: 'GlobalCare', monthlyCost: 240, coverage: 'Family', status: 'Active' },
  { id: 'ben_2', name: 'Dental & Vision Plus', category: 'Dental & Vision', provider: 'BrightSmile', monthlyCost: 65, coverage: 'Individual', status: 'Active' },
];

export const fetchBenefitPlans = async () => {
  return { success: true, data: [...localPlans] };
};

export const updateBenefitPlan = async (planId, updates) => {
  localPlans = localPlans.map((p) => (p.id === planId ? { ...p, ...updates } : p));
  return { success: true, data: localPlans.find((p) => p.id === planId) || null };
};
