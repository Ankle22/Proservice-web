import { useState, useEffect } from 'react';
import { X, Smartphone, Wallet } from 'lucide-react';
import { PHONE_COUNTRY_CODE, PHONE_PLACEHOLDER } from '../constants/locale';
import { formatSubscriptionPrice } from '../constants/subscriptions';

export const PAYMENT_METHODS = [
  {
    id: 'momo',
    label: 'MTN Mobile Money',
    shortLabel: 'MOMO',
    description: 'Paiement via votre compte MTN MoMo',
    color: 'momo',
  },
  {
    id: 'om',
    label: 'Orange Money',
    shortLabel: 'OM',
    description: 'Paiement via votre compte Orange Money',
    color: 'om',
  },
];

function normalizePhone(value) {
  return value.replace(/\s/g, '').replace(/^\+237/, '');
}

function isValidCameroonPhone(phone) {
  const digits = normalizePhone(phone).replace(/\D/g, '');
  return digits.length >= 9 && /^6\d{8}$/.test(digits);
}

export default function SubscriptionPaymentModal({
  open,
  plan,
  defaultPhone = '',
  loading = false,
  error = '',
  onClose,
  onConfirm,
}) {
  const [method, setMethod] = useState('momo');
  const [phone, setPhone] = useState(defaultPhone);
  const [localError, setLocalError] = useState('');

  useEffect(() => {
    if (open) {
      setMethod('momo');
      setPhone(defaultPhone);
      setLocalError('');
    }
  }, [open, defaultPhone]);

  if (!open || !plan) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!method) {
      setLocalError('Choisissez un moyen de paiement.');
      return;
    }
    if (!phone.trim()) {
      setLocalError('Indiquez votre numéro de téléphone.');
      return;
    }
    if (!isValidCameroonPhone(phone)) {
      setLocalError('Numéro invalide. Format attendu : 6 XX XX XX XX.');
      return;
    }
    setLocalError('');
    onConfirm({ paymentMethod: method, paymentPhone: normalizePhone(phone) });
  };

  const displayError = localError || error;

  return (
    <div className="admin-modal-overlay" onClick={onClose} role="presentation">
      <div
        className="admin-modal subscription-payment-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="subscription-payment-title"
        aria-modal="true"
      >
        <div className="admin-modal__header subscription-payment-modal__header">
          <div>
            <h2 id="subscription-payment-title">Paiement de l&apos;abonnement</h2>
            <p className="subscription-payment-modal__plan">
              {plan.periodLabel} — <strong>{formatSubscriptionPrice(plan.price)}</strong>
            </p>
          </div>
          <button
            type="button"
            className="subscription-payment-modal__close"
            onClick={onClose}
            aria-label="Fermer"
            disabled={loading}
          >
            <X size={20} />
          </button>
        </div>

        <form className="subscription-payment-form" onSubmit={handleSubmit}>
          <fieldset className="subscription-payment-methods">
            <legend>Moyen de paiement</legend>
            {PAYMENT_METHODS.map((opt) => (
              <label
                key={opt.id}
                className={`subscription-payment-method subscription-payment-method--${opt.color}${method === opt.id ? ' subscription-payment-method--active' : ''}`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={opt.id}
                  checked={method === opt.id}
                  onChange={() => {
                    setMethod(opt.id);
                    setLocalError('');
                  }}
                />
                <span className="subscription-payment-method__icon" aria-hidden>
                  <Wallet size={20} />
                </span>
                <span className="subscription-payment-method__body">
                  <strong>{opt.shortLabel}</strong>
                  <span>{opt.label}</span>
                </span>
              </label>
            ))}
          </fieldset>

          <label className="form-field">
            <span>Numéro {method === 'om' ? 'Orange Money' : 'MTN MoMo'} *</span>
            <div className="subscription-payment-phone">
              <span className="subscription-payment-phone__prefix">
                <Smartphone size={16} />
                {PHONE_COUNTRY_CODE}
              </span>
              <input
                type="tel"
                className="form-input-standalone"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setLocalError('');
                }}
                placeholder={PHONE_PLACEHOLDER}
                autoComplete="tel"
                required
              />
            </div>
            <small className="form-field__hint">
              Vous recevrez une demande de confirmation sur ce numéro (simulation en démo).
            </small>
          </label>

          {displayError && <p className="form-error">{displayError}</p>}

          <div className="admin-modal__actions subscription-payment-modal__actions">
            <button type="button" className="btn btn--outline" onClick={onClose} disabled={loading}>
              Annuler
            </button>
            <button type="submit" className="btn btn--primary" disabled={loading}>
              {loading ? 'Paiement en cours…' : `Payer ${formatSubscriptionPrice(plan.price)}`}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
