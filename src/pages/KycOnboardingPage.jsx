import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  User,
  Mail,
  Phone,
  Lock,
  MapPin,
  Briefcase,
  FileText,
  Upload,
  Check,
  ChevronLeft,
  ChevronRight,
  Building2,
} from 'lucide-react';
import { SERVICE_CATEGORIES } from '../constants/categories';
import { PHONE_PLACEHOLDER } from '../constants/locale';
import { KYC_DOCUMENTS, ACCOUNT_TYPES } from '../constants/accounts';
import TermsAcceptanceModal from '../components/TermsAcceptanceModal';
import AuthLayout from '../components/AuthLayout';
import { hasKycDocument, getDocumentFileName, readKycFile } from '../utils/kycDocuments';
import { findUserByEmail } from '../utils/auth';
import { getPendingRegistration, savePendingRegistration } from '../utils/pendingRegistration';

const STEPS = ['Identité', 'Activité', 'Documents', 'Confirmation'];

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  city: '',
  district: '',
  specialty: '',
  bio: '',
  available24h: false,
  businessName: '',
  rccm: '',
  address: '',
  employeeCount: '',
  documents: {},
};

function StepIndicator({ current, total }) {
  return (
    <div className="kyc-steps">
      {Array.from({ length: total }, (_, i) => (
        <div
          key={STEPS[i]}
          className={`kyc-step ${i === current ? 'kyc-step--active' : ''} ${i < current ? 'kyc-step--done' : ''}`}
        >
          <span className="kyc-step__num">{i < current ? <Check size={14} /> : i + 1}</span>
          <span className="kyc-step__label">{STEPS[i]}</span>
        </div>
      ))}
    </div>
  );
}

function FileUploadField({ doc, value, onChange, onError }) {
  const fileName = getDocumentFileName(value);
  const [loading, setLoading] = useState(false);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    onError('');

    try {
      const payload = await readKycFile(file);
      onChange(doc.id, payload);
    } catch (err) {
      onError(err.message || 'Erreur lors du téléversement.');
    } finally {
      setLoading(false);
      e.target.value = '';
    }
  };

  return (
    <label className="kyc-upload">
      <input
        type="file"
        accept="image/*,.pdf"
        className="kyc-upload__input"
        onChange={handleFile}
        disabled={loading}
      />
      <div className="kyc-upload__box">
        <Upload size={22} />
        <div>
          <strong>{doc.label}</strong>
          {doc.required ? <span className="kyc-upload__required">Obligatoire</span> : null}
          {loading ? (
            <span className="kyc-upload__file">Chargement...</span>
          ) : fileName ? (
            <span className="kyc-upload__file">{fileName}</span>
          ) : null}
        </div>
      </div>
    </label>
  );
}

export default function KycOnboardingPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const accountType = searchParams.get('type') === 'enterprise'
    ? ACCOUNT_TYPES.ENTERPRISE
    : ACCOUNT_TYPES.TECHNICIAN;

  const isEnterprise = accountType === ACCOUNT_TYPES.ENTERPRISE;
  const documents = KYC_DOCUMENTS[isEnterprise ? 'enterprise' : 'technician'];

  const [step, setStep] = useState(0);
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [docError, setDocError] = useState('');
  const [loading, setLoading] = useState(false);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);

  useEffect(() => {
    const pending = getPendingRegistration();
    if (!pending || pending.accountType !== accountType) return;

    setForm((prev) => ({
      ...prev,
      name: pending.name || '',
      email: pending.email || '',
      phone: pending.phone || '',
      password: pending.password || '',
      confirmPassword: pending.password || '',
      city: pending.city || '',
      district: pending.district || '',
      specialty: pending.specialty || '',
      bio: pending.bio || '',
      available24h: Boolean(pending.available24h),
      businessName: pending.businessName || '',
      rccm: pending.rccm || '',
      address: pending.address || '',
      employeeCount: pending.employeeCount || '',
      documents: pending.documents || {},
    }));
  }, [accountType]);

  const title = isEnterprise ? 'Inscription entreprise' : 'Inscription technicien';

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setError('');
  };

  const handleDocument = (docId, fileName) => {
    setForm((prev) => ({
      ...prev,
      documents: { ...prev.documents, [docId]: fileName },
    }));
  };

  const validateStep = () => {
    if (step === 0) {
      if (!form.name || !form.email || !form.phone || !form.password) {
        return 'Veuillez remplir tous les champs obligatoires.';
      }
      if (form.password.length < 6) return 'Mot de passe : 6 caractères minimum.';
      if (form.password !== form.confirmPassword) return 'Les mots de passe ne correspondent pas.';
    }
    if (step === 1) {
      if (!form.city || !form.specialty) return 'Ville et spécialité sont obligatoires.';
      if (isEnterprise && (!form.businessName || !form.rccm || !form.address)) {
        return 'Renseignez les informations de l\'entreprise.';
      }
    }
    if (step === 2) {
      const missing = documents.filter((d) => d.required && !hasKycDocument(form.documents, d.id));
      if (missing.length) return `Document manquant : ${missing[0].label}`;
    }
    return '';
  };

  const handleNext = () => {
    const err = validateStep();
    if (err) {
      setError(err);
      return;
    }
    setError('');
    setStep((s) => s + 1);
  };

  const completeKycRegistration = async () => {
    if (findUserByEmail(form.email.trim())) {
      setError('Un compte existe déjà avec cet email.');
      return;
    }

    setLoading(true);
    await new Promise((r) => setTimeout(r, 400));

    const userPayload = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      password: form.password,
      accountType,
      city: form.city.trim(),
      district: form.district.trim(),
      specialty: form.specialty,
      bio: form.bio.trim(),
      available24h: form.available24h,
      documents: form.documents,
      ...(isEnterprise && {
        businessName: form.businessName.trim(),
        rccm: form.rccm.trim(),
        address: form.address.trim(),
        employeeCount: form.employeeCount.trim(),
      }),
    };

    savePendingRegistration(userPayload);
    setLoading(false);
    navigate(`/abonnement?signup=1&type=${isEnterprise ? 'enterprise' : 'technician'}`);
  };

  const handleSubmit = async () => {
    const err = validateStep();
    if (err) {
      setError(err);
      return;
    }

    if (!termsAccepted) {
      setTermsModalOpen(true);
      return;
    }

    await completeKycRegistration();
  };

  const handleTermsAccept = () => {
    setTermsAccepted(true);
    setTermsModalOpen(false);
    completeKycRegistration();
  };

  const recapItems = useMemo(() => {
    const items = [
      { label: 'Type', value: isEnterprise ? 'Entreprise' : 'Technicien' },
      { label: 'Nom', value: form.name },
      { label: 'Email', value: form.email },
      { label: 'Téléphone', value: form.phone },
      { label: 'Ville', value: form.city },
      { label: 'Spécialité', value: SERVICE_CATEGORIES.find((c) => c.id === form.specialty)?.label },
    ];
    if (isEnterprise) {
      items.push(
        { label: 'Entreprise', value: form.businessName },
        { label: 'RCCM', value: form.rccm },
        { label: 'Adresse', value: form.address }
      );
    }
    if (form.available24h) {
      items.push({ label: 'Disponibilité', value: '24h/24 (éligible SOS)' });
    }
    return items;
  }, [form, isEnterprise]);

  if (!['technician', 'enterprise'].includes(searchParams.get('type') || '')) {
    return (
      <AuthLayout context="pro">
        <h1>Type de profil requis</h1>
        <p className="auth-card__subtitle">Sélectionnez d&apos;abord technicien ou entreprise.</p>
        <Link to="/devenir-professionnel" className="btn btn--primary btn--full">
          Choisir mon profil
        </Link>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout context="kyc" cardClassName="kyc-card" pageClassName="page--kyc">
        <div className="kyc-card__header">
          <div>
            <p className="kyc-card__eyebrow">Onboarding KYC</p>
            <h1>{title}</h1>
            <p className="auth-card__subtitle">
              Complétez votre dossier, puis payez votre abonnement pour créer le compte.
              Un administrateur validera votre profil sous 48 h.
            </p>
          </div>
          {isEnterprise ? <Building2 size={32} className="kyc-card__type-icon" /> : <User size={32} className="kyc-card__type-icon" />}
        </div>

        <StepIndicator current={step} total={STEPS.length} />

        {step === 0 && (
          <div className="auth-form">
            <div className="form-row">
              <label className="form-field">
                <span>Nom complet</span>
                <div className="form-field__input-wrap">
                  <User size={18} />
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Ex. Ibrahim Aboubakar"
                    required
                  />
                </div>
              </label>
              <label className="form-field">
                <span>Email</span>
                <div className="form-field__input-wrap">
                  <Mail size={18} />
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="votre@email.com"
                    required
                  />
                </div>
              </label>
            </div>
            <label className="form-field">
              <span>Téléphone</span>
              <div className="form-field__input-wrap">
                <Phone size={18} />
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder={PHONE_PLACEHOLDER}
                  required
                />
              </div>
            </label>
            <div className="form-row">
              <label className="form-field">
                <span>Mot de passe</span>
                <div className="form-field__input-wrap">
                  <Lock size={18} />
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="6 car. min."
                    required
                  />
                </div>
              </label>
              <label className="form-field">
                <span>Confirmation</span>
                <div className="form-field__input-wrap">
                  <Lock size={18} />
                  <input
                    type="password"
                    name="confirmPassword"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Confirmer"
                    required
                  />
                </div>
              </label>
            </div>
          </div>
        )}

        {step === 1 && (
          <div className="auth-form">
            {isEnterprise && (
              <>
                <div className="form-row">
                  <label className="form-field">
                    <span>Nom de l&apos;entreprise</span>
                    <div className="form-field__input-wrap">
                      <Building2 size={18} />
                      <input
                        name="businessName"
                        value={form.businessName}
                        onChange={handleChange}
                        placeholder="Ex. Plomberie Express SARL"
                        required
                      />
                    </div>
                  </label>
                  <label className="form-field">
                    <span>Numéro RCCM</span>
                    <div className="form-field__input-wrap">
                      <FileText size={18} />
                      <input
                        name="rccm"
                        value={form.rccm}
                        onChange={handleChange}
                        placeholder="Ex. RC/DLA/2024/B/1234"
                        required
                      />
                    </div>
                  </label>
                </div>
                <label className="form-field">
                  <span>Adresse du siège</span>
                  <div className="form-field__input-wrap">
                    <MapPin size={18} />
                    <input
                      name="address"
                      value={form.address}
                      onChange={handleChange}
                      placeholder="Ex. Akwa, Douala"
                      required
                    />
                  </div>
                </label>
                <label className="form-field">
                  <span>Nombre d&apos;employés / techniciens</span>
                  <input className="form-input-standalone" name="employeeCount" value={form.employeeCount} onChange={handleChange} placeholder="Ex. 5" />
                </label>
              </>
            )}

            <div className="form-row">
              <label className="form-field">
                <span>Ville d&apos;intervention</span>
                <div className="form-field__input-wrap">
                  <MapPin size={18} />
                  <input name="city" placeholder="Douala, Yaoundé..." value={form.city} onChange={handleChange} required />
                </div>
              </label>
              <label className="form-field">
                <span>Quartier principal</span>
                <div className="form-field__input-wrap">
                  <MapPin size={18} />
                  <input name="district" placeholder="Akwa, Bastos..." value={form.district} onChange={handleChange} />
                </div>
              </label>
            </div>

            <label className="form-field">
              <span>Spécialité principale</span>
              <div className="form-field__input-wrap">
                <Briefcase size={18} />
                <select name="specialty" value={form.specialty} onChange={handleChange} required className="form-select">
                  <option value="">Choisir...</option>
                  {SERVICE_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.label}</option>
                  ))}
                </select>
              </div>
            </label>

            <label className="form-field">
              <span>Présentation</span>
              <textarea name="bio" rows={3} value={form.bio} onChange={handleChange} placeholder="Décrivez votre expérience et vos services..." />
            </label>

            <label className="kyc-checkbox">
              <input type="checkbox" name="available24h" checked={form.available24h} onChange={handleChange} />
              <span>Je suis disponible 24h/24 pour les interventions urgentes (SOS)</span>
            </label>
          </div>
        )}

        {step === 2 && (
          <div className="kyc-documents">
            <p className="kyc-documents__intro">
              Téléversez les pièces demandées. Formats : PDF, JPG, PNG — max. 2 Mo par fichier.
            </p>
            {docError && <p className="form-error">{docError}</p>}
            {documents.map((doc) => (
              <FileUploadField
                key={doc.id}
                doc={doc}
                value={form.documents[doc.id]}
                onChange={handleDocument}
                onError={setDocError}
              />
            ))}
          </div>
        )}

        {step === 3 && (
          <div className="kyc-recap">
            <ul className="kyc-recap__list">
              {recapItems.map((item) => (
                <li key={item.label}>
                  <span>{item.label}</span>
                  <strong>{item.value || '—'}</strong>
                </li>
              ))}
            </ul>
            <div className="kyc-recap__docs">
              <h3>Documents fournis</h3>
              <ul>
                {documents.map((doc) => (
                  <li key={doc.id}>
                    {doc.label} : {hasKycDocument(form.documents, doc.id) ? (
                      <strong>{getDocumentFileName(form.documents[doc.id])}</strong>
                    ) : (
                      <em>Non fourni</em>
                    )}
                  </li>
                ))}
              </ul>
            </div>
            <p className="kyc-recap__notice">
              En continuant, vous choisirez votre abonnement et paierez par MoMo ou Orange Money.
              <strong> Votre compte ne sera créé qu&apos;après paiement réussi.</strong>
              {' '}L&apos;équipe ProService validera ensuite votre dossier KYC sous 48 h.
            </p>
            <p className="auth-terms-hint">
              {termsAccepted ? (
                <>Conditions générales acceptées.{' '}</>
              ) : (
                <>Vous devez accepter les conditions avant de passer au paiement.{' '}</>
              )}
              <button
                type="button"
                className="auth-terms-hint__link"
                onClick={() => setTermsModalOpen(true)}
              >
                Lire les conditions générales
              </button>
            </p>
          </div>
        )}

        {error && <p className="form-error">{error}</p>}

        <div className="kyc-actions">
          {step > 0 ? (
            <button type="button" className="btn btn--outline" onClick={() => setStep((s) => s - 1)}>
              <ChevronLeft size={18} />
              Retour
            </button>
          ) : (
            <Link to="/devenir-professionnel" className="btn btn--outline">
              <ChevronLeft size={18} />
              Retour
            </Link>
          )}

          {step < STEPS.length - 1 ? (
            <button type="button" className="btn btn--primary" onClick={handleNext}>
              Continuer
              <ChevronRight size={18} />
            </button>
          ) : (
            <button type="button" className="btn btn--primary" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Préparation…' : 'Continuer vers le paiement'}
            </button>
          )}
        </div>

      <TermsAcceptanceModal
        open={termsModalOpen}
        onClose={() => setTermsModalOpen(false)}
        onAccept={handleTermsAccept}
      />
    </AuthLayout>
  );
}
