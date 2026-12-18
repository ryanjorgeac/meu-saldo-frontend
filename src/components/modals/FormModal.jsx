import React, { useEffect } from 'react';
import './FormModal.css';

const FormModal = ({ onClose, children }) => {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" role="dialog" aria-modal="true" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" type="button" aria-label="Fechar" onClick={onClose}>
          &times;
        </button>
        {children}
      </div>
    </div>
  );
};

export default FormModal;