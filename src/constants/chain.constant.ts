export const CHAIN = {
  clinicCode: process.env.CHAIN_CLINIC_CODE || 'dcm-organization',
  password: process.env.CHAIN_PASSWORD || '',
  accounts: {
    admin: process.env.CHAIN_ADMIN_USERNAME || 'admin',
    branchAdmin: process.env.CHAIN_BRANCH_ADMIN_USERNAME || 'branch_admin',
    doctor: process.env.CHAIN_DOCTOR_USERNAME || 'bslam',
    branchDoctor: process.env.CHAIN_BRANCH_DOCTOR_USERNAME || 'bsminhanh',
  },
  root: process.env.CHAIN_ROOT_NAME || 'Chuỗi',
  branchA: process.env.CHAIN_BRANCH_A_NAME || 'Cơ sở 01',
  branchB: process.env.CHAIN_BRANCH_B_NAME || 'Cơ sở 02',
  branchC: process.env.CHAIN_BRANCH_C_NAME || 'Cơ sở 03',
} as const;

export type ChainRole = keyof typeof CHAIN.accounts;
