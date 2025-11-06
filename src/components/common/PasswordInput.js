import { useState } from 'react'

export default function PasswordInput({ 
  id,
  value, 
  onChange, 
  placeholder = "Tu contraseña",
  required = false,
  disabled = false,
  className = "",
  style = {}
}) {
  const [showPassword, setShowPassword] = useState(false)
  const [isHovered, setIsHovered] = useState(false)

  return (
    <>
      <div style={{ position: 'relative', width: '100%', display: 'block' }}>
        <input
          type={showPassword ? "text" : "password"}
          id={id}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={className}
          style={{
            width: '100%',
            paddingRight: '50px',
            ...style
          }}
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          disabled={disabled}
          onMouseEnter={() => !disabled && setIsHovered(true)}
          onMouseLeave={() => !disabled && setIsHovered(false)}
          title={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
          style={{
            position: 'absolute',
            right: '12px',
            top: '50%',
            transform: 'translateY(-50%)',
            background: 'transparent',
            border: 'none',
            cursor: disabled ? 'not-allowed' : 'pointer',
            padding: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 99999,
            opacity: disabled ? 0.5 : 1,
            outline: 'none',
            pointerEvents: disabled ? 'none' : 'auto'
          }}
        >
          <i 
            className={`bi ${showPassword ? 'bi-eye-slash-fill' : 'bi-eye-fill'}`}
            aria-hidden="true"
            style={{
              color: isHovered ? '#60a5fa' : '#93c5fd',
              fontSize: '1.5rem',
              display: 'block',
              lineHeight: 1,
              transition: 'color 0.2s ease',
              filter: 'drop-shadow(0 0 8px rgba(147, 197, 253, 0.8))',
              pointerEvents: 'none'
            }}
          ></i>
        </button>
      </div>

      {/* Estilos globales críticos */}
      <style jsx global>{`
        button[type="button"] i.bi {
          visibility: visible !important;
          display: block !important;
        }
      `}</style>
    </>
  )
}