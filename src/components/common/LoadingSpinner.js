export default function LoadingSpinner({ size = 'md', text = 'Cargando...' }) {
  const spinnerSize = {
    sm: { width: '20px', height: '20px' },
    md: { width: '30px', height: '30px' },
    lg: { width: '40px', height: '40px' },
  }

  return (
    <div className="d-flex flex-column align-items-center justify-content-center py-4">
      <div 
        className="spinner"
        style={spinnerSize[size]}
      ></div>
      {text && (
        <small className="text-muted mt-2">{text}</small>
      )}
    </div>
  )
}