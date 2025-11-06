import { Alert as BootstrapAlert } from 'react-bootstrap'

export default function Alert({ type = 'info', message, onClose, dismissible = false }) {
  if (!message) return null

  const getAlertClass = () => {
    switch (type) {
      case 'success':
        return 'alert-success-custom'
      case 'error':
      case 'danger':
        return 'alert-danger-custom'
      case 'warning':
        return 'alert-warning-custom'
      default:
        return 'alert-info-custom'
    }
  }

  const getIcon = () => {
    switch (type) {
      case 'success':
        return 'bi-check-circle-fill'
      case 'error':
      case 'danger':
        return 'bi-exclamation-triangle-fill'
      case 'warning':
        return 'bi-exclamation-circle-fill'
      default:
        return 'bi-info-circle-fill'
    }
  }

  return (
    <div className={`alert-custom ${getAlertClass()}`}>
      <div className="d-flex align-items-start">
        <i className={`bi ${getIcon()} me-2`} style={{ fontSize: '1.1rem' }}></i>
        <div className="flex-grow-1">
          {message}
        </div>
        {dismissible && onClose && (
          <button
            type="button"
            className="btn-close btn-close-white ms-2"
            onClick={onClose}
            aria-label="Close"
          ></button>
        )}
      </div>
    </div>
  )
}