export const ACCOUNT_TYPES = {
  CLIENT: 'client',
  TECHNICIAN: 'technician',
  ENTERPRISE: 'enterprise',
  ADMIN: 'admin',
};

export const ADMIN_ROLES = {
  SUPER: 'superadmin',
  ADMIN: 'admin',
};

export const ADMIN_ROLE_LABELS = {
  [ADMIN_ROLES.SUPER]: 'Super administrateur',
  [ADMIN_ROLES.ADMIN]: 'Administrateur',
};

export const VALIDATION_STATUS = {
  PENDING: 'pending',
  VALIDATED: 'validated',
  REJECTED: 'rejected',
};

export const ACCOUNT_TYPE_LABELS = {
  [ACCOUNT_TYPES.CLIENT]: 'Client',
  [ACCOUNT_TYPES.TECHNICIAN]: 'Technicien',
  [ACCOUNT_TYPES.ENTERPRISE]: 'Entreprise',
  [ACCOUNT_TYPES.ADMIN]: 'Administrateur',
};

export const VALIDATION_STATUS_LABELS = {
  [VALIDATION_STATUS.PENDING]: 'En attente de validation',
  [VALIDATION_STATUS.VALIDATED]: 'Compte validé',
  [VALIDATION_STATUS.REJECTED]: 'Compte non validé',
};

export const KYC_DOCUMENTS = {
  technician: [
    { id: 'idCard', label: "Pièce d'identité (CNI ou passeport)", required: true },
    { id: 'profilePhoto', label: 'Photo professionnelle', required: true },
    { id: 'certificate', label: 'Certificat / diplôme métier (optionnel)', required: false },
  ],
  enterprise: [
    { id: 'rccm', label: 'Registre de commerce (RCCM)', required: true },
    { id: 'idRepresentative', label: "Pièce d'identité du représentant", required: true },
    { id: 'insurance', label: 'Attestation d\'assurance (optionnel)', required: false },
  ],
};
