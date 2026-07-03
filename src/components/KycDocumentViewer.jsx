import { useState, useEffect } from 'react';
import { Eye, FileText, Image as ImageIcon, X, AlertCircle } from 'lucide-react';
import {
  getKycDocumentList,
  normalizeKycDocument,
  canPreviewDocument,
  isImageDocument,
  isPdfDocument,
  getDocumentFileName,
  hasKycDocument,
  getDocumentPreviewUrl,
} from '../utils/kycDocuments';

function DocumentPreviewModal({ docLabel, document, onClose }) {
  const normalized = normalizeKycDocument(document);
  const previewable = canPreviewDocument(document);
  const previewUrl = previewable ? getDocumentPreviewUrl(document) : null;

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  return (
    <div className="doc-preview-overlay" onClick={onClose} role="presentation">
      <div className="doc-preview-modal" onClick={(e) => e.stopPropagation()}>
        <div className="doc-preview-modal__header">
          <h3>{docLabel}</h3>
          <button type="button" className="doc-preview-modal__close" onClick={onClose} aria-label="Fermer">
            <X size={20} />
          </button>
        </div>
        <p className="doc-preview-modal__filename">{normalized?.fileName}</p>
        <div className="doc-preview-modal__body">
          {previewable && isImageDocument(document) && previewUrl && (
            <img src={previewUrl} alt={docLabel} className="doc-preview-modal__image" />
          )}
          {previewable && isPdfDocument(document) && previewUrl && (
            <iframe
              title={docLabel}
              src={previewUrl}
              className="doc-preview-modal__pdf"
            />
          )}
          {!previewable && (
            <div className="doc-preview-modal__unavailable">
              <AlertCircle size={32} />
              <p>Aperçu indisponible pour ce document.</p>
              <span>{normalized?.fileName}</span>
              <small>
                Le fichier a peut-être été enregistré avant la mise à jour du système.
                Demandez au professionnel de soumettre à nouveau son dossier KYC.
              </small>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DocumentCard({ definition, document, onPreview }) {
  const normalized = normalizeKycDocument(document);
  const fileName = getDocumentFileName(document);
  const missing = !fileName;
  const previewable = canPreviewDocument(document);

  return (
    <article className={`kyc-doc-card ${missing ? 'kyc-doc-card--missing' : ''}`}>
      <div className="kyc-doc-card__preview">
        {previewable && isImageDocument(document) ? (
          <img src={normalized.dataUrl} alt={definition.label} />
        ) : previewable && isPdfDocument(document) ? (
          <div className="kyc-doc-card__pdf-icon">
            <FileText size={28} />
            <span>PDF</span>
          </div>
        ) : (
          <div className="kyc-doc-card__placeholder">
            {missing ? <AlertCircle size={24} /> : <ImageIcon size={24} />}
          </div>
        )}
      </div>
      <div className="kyc-doc-card__body">
        <h4>{definition.label}</h4>
        {definition.required ? (
          <span className="kyc-doc-card__tag">Obligatoire</span>
        ) : (
          <span className="kyc-doc-card__tag kyc-doc-card__tag--optional">Optionnel</span>
        )}
        <p className="kyc-doc-card__filename">
          {missing ? 'Non fourni' : fileName}
        </p>
        {!missing && (
          <button
            type="button"
            className="btn btn--outline btn--sm kyc-doc-card__btn"
            onClick={onPreview}
          >
            <Eye size={14} />
            {previewable ? 'Visualiser' : 'Voir le détail'}
          </button>
        )}
      </div>
    </article>
  );
}

export default function KycDocumentViewer({ accountType, documents }) {
  const [preview, setPreview] = useState(null);
  const definitions = getKycDocumentList(accountType);

  if (!definitions.length) return null;

  const providedCount = definitions.filter((d) => hasKycDocument(documents, d.id)).length;

  return (
    <div className="kyc-doc-viewer">
      <div className="kyc-doc-viewer__header">
        <h3>Documents KYC</h3>
        <span className="kyc-doc-viewer__count">
          {providedCount}/{definitions.length} fournis
        </span>
      </div>
      <p className="kyc-doc-viewer__hint">
        Consultez chaque pièce avant de valider ou refuser le compte.
      </p>
      <div className="kyc-doc-viewer__grid">
        {definitions.map((definition) => (
          <DocumentCard
            key={definition.id}
            definition={definition}
            document={documents?.[definition.id]}
            onPreview={() => setPreview({ definition, document: documents?.[definition.id] })}
          />
        ))}
      </div>

      {preview && (
        <DocumentPreviewModal
          docLabel={preview.definition.label}
          document={preview.document}
          onClose={() => setPreview(null)}
        />
      )}
    </div>
  );
}
