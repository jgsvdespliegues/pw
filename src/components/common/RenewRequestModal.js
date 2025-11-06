import { useState } from 'react';
import styles from '../../styles/RenewRequestModal.module.css';

export default function RenewRequestModal({ isOpen, onClose, onSubmit, userEmail, storeName }) {
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    
    if (!selectedFile) {
      setFile(null);
      return;
    }

    // Validar tipo de archivo
    const validTypes = ['image/jpeg', 'image/png', 'image/jpg', 'application/pdf'];
    if (!validTypes.includes(selectedFile.type)) {
      setError('Solo se permiten archivos JPG, PNG o PDF');
      setFile(null);
      return;
    }

    // Validar tamaño (máx 5MB)
    if (selectedFile.size > 5 * 1024 * 1024) {
      setError('El archivo no debe superar los 5MB');
      setFile(null);
      return;
    }

    setError('');
    setFile(selectedFile);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!message.trim()) {
      setError('Por favor escribe un mensaje');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('message', message);
      formData.append('userEmail', userEmail);
      formData.append('storeName', storeName);
      
      if (file) {
        formData.append('file', file);
      }

      const response = await fetch('/api/admin/renew-request', {
        method: 'POST',
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Error al enviar la solicitud');
      }

      // Limpiar formulario
      setMessage('');
      setFile(null);
      
      // Llamar callback de éxito
      if (onSubmit) {
        onSubmit(data);
      }

      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay} onClick={onClose}>
      <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
        <div className={styles.modalHeader}>
          <h2>Solicitar Renovación del Plan Full</h2>
          <button className={styles.closeButton} onClick={onClose}>
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.infoBox}>
            <p><strong>Tienda:</strong> {storeName}</p>
            <p><strong>Email:</strong> {userEmail}</p>
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="message">
              Mensaje al administrador <span className={styles.required}>*</span>
            </label>
            <textarea
              id="message"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Escribe tu mensaje aquí. Puedes incluir detalles sobre el método de pago, fecha de transferencia, etc."
              rows={6}
              required
              disabled={loading}
            />
          </div>

          <div className={styles.formGroup}>
            <label htmlFor="file">
              Adjuntar comprobante (opcional)
              <span className={styles.fileInfo}>JPG, PNG o PDF - Máx 5MB</span>
            </label>
            <div className={styles.fileInputWrapper}>
              <input
                type="file"
                id="file"
                accept=".jpg,.jpeg,.png,.pdf"
                onChange={handleFileChange}
                disabled={loading}
              />
              {file && (
                <div className={styles.filePreview}>
                  <span>📎 {file.name}</span>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className={styles.removeFileButton}
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>
          </div>

          {error && (
            <div className={styles.errorMessage}>
              {error}
            </div>
          )}

          <div className={styles.modalFooter}>
            <button
              type="button"
              onClick={onClose}
              className={styles.cancelButton}
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={styles.submitButton}
              disabled={loading}
            >
              {loading ? 'Enviando...' : 'Enviar Solicitud'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}