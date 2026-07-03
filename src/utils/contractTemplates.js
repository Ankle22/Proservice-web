export const CONTRACT_TEMPLATES = [
  {
    id: 'prestation',
    name: 'Contrat de prestation de services',
    file: 'contrat-prestation-services.pdf',
    size: '245 Ko',
  },
  {
    id: 'partenariat',
    name: 'Convention de partenariat entreprise',
    file: 'convention-partenariat.pdf',
    size: '312 Ko',
  },
  {
    id: 'sos',
    name: 'Avenant intervention urgente (SOS)',
    file: 'avenant-sos.pdf',
    size: '180 Ko',
  },
];

export function downloadContractTemplate(templateId) {
  const tpl = CONTRACT_TEMPLATES.find((t) => t.id === templateId);
  if (!tpl) return false;

  const base = process.env.PUBLIC_URL || '';
  const link = document.createElement('a');
  link.href = `${base}/contracts/${tpl.file}`;
  link.download = tpl.file;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  return true;
}
