import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import styles from '../styles/ResetPassword.module.css'

export default function ResetPassword() {
  const router = useRouter()
  const { token } = router.query

  const [formData, setFormData] = useState({
    password: '',
    confirmPassword: ''
  })

  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const [validatingToken, setValidatingToken] = useState(true)
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })
  const [tokenValid, setTokenValid] = useState(false)
  const [userInfo, setUserInfo] = useState(null)

  useEffect(() => {
    if (token) {
      validateToken()
    }
  }, [token])

  const validateToken = async () => {
    try {
      const response = await fetch('/api/auth/validate-reset-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token }),
      })

      const data = await response.json()

      if (response.ok) {
        setTokenValid(true)
        setUserInfo(data.user || null)
      } else {
        setTokenValid(false)
        setAlert({
          show: true,
          type: 'error',
          message: data.error || 'El enlace de recuperación ha expirado o no es válido'
        })
      }
    } catch (error) {
      console.error('Token validation error:', error)
      setTokenValid(false)
      setAlert({
        show: true,
        type: 'error',
        message: 'Error validando el enlace de recuperación'
      })
    } finally {
      setValidatingToken(false)
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.password) {
      newErrors.password = 'La contraseña es obligatoria'
    } else if (formData.password.length < 6) {
      newErrors.password = 'La contraseña debe tener al menos 6 caracteres'
    } else if (!/(?=.*[@$!%*?&#])/.test(formData.password)) {
      newErrors.password = 'Debe contener al menos un carácter especial'
    } else if (!/(?=.*[A-Z])/.test(formData.password)) {
      newErrors.password = 'Debe contener al menos una letra mayúscula'
    } else if (!/(?=.*\d)/.test(formData.password)) {
      newErrors.password = 'Debe contener al menos un número'
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Debes confirmar tu contraseña'
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Las contraseñas no coinciden'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)
    setAlert({ show: false, type: '', message: '' })

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          token,
          password: formData.password
        }),
      })

      const data = await response.json()

      if (response.ok) {
        setAlert({
          show: true,
          type: 'success',
          message: '✅ Contraseña restablecida exitosamente. Redirigiendo al login...'
        })
        setTimeout(() => {
          if (userInfo && userInfo.storeName) {
            router.push(`/${userInfo.storeName}/login`)
          } else {
            router.push('/login')
          }
        }, 2000)
      } else {
        setAlert({
          show: true,
          type: 'error',
          message: data.error || 'Error restableciendo la contraseña'
        })
      }
    } catch (error) {
      console.error('Reset password error:', error)
      setAlert({
        show: true,
        type: 'error',
        message: 'Error de conexión. Inténtalo nuevamente.'
      })
    } finally {
      setLoading(false)
    }
  }

  const getPasswordStrength = () => {
    const password = formData.password
    if (!password) return { strength: 0, label: '', color: '' }

    let strength = 0
    if (password.length >= 6) strength++
    if (password.length >= 8) strength++
    if (/(?=.*[@$!%*?&#])/.test(password)) strength++
    if (/(?=.*[A-Z])/.test(password)) strength++
    if (/(?=.*\d)/.test(password)) strength++
    if (/(?=.*[@$!%*?&#])/.test(password)) strength++

    if (strength <= 2) return { strength: 33, label: 'Débil', color: '#ef4444' }
    if (strength <= 4) return { strength: 66, label: 'Media', color: '#f59e0b' }
    return { strength: 100, label: 'Fuerte', color: '#10b981' }
  }

  const passwordStrength = getPasswordStrength()

  // Estado: Validando token
  if (validatingToken) {
    return (
      <div className={styles.container}>
        <div className={styles.formContainer}>
          <div className={styles.loadingContainer}>
            <div className={styles.spinner}></div>
            <p style={{ marginTop: '1rem', color: '#94a3b8' }}>Validando enlace...</p>
          </div>
        </div>
      </div>
    )
  }

  // Estado: Token inválido
  if (!tokenValid) {
    return (
      <div className={styles.container}>
        <div className={styles.formContainer}>
          <div className={styles.invalidContainer}>
            <div className={styles.invalidIcon}>⚠️</div>
            <h3>Enlace Inválido</h3>
            <p>El enlace de recuperación ha expirado o no es válido.<br />Por favor, solicita un nuevo enlace.</p>
            {alert.show && (
              <div className={`${styles.alert} ${styles[alert.type]}`}>
                {alert.message}
              </div>
            )}
            <div className={styles.buttonGroup}>
              <button className={styles.primaryButton} onClick={() => router.push('/forgot-password')}>
                📧 Solicitar nuevo enlace
              </button>
              <button className={styles.secondaryButton} onClick={() => router.push('/login')}>
                ← Volver al login
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Formulario principal
  return (
    <div className={styles.container}>
      <div className={styles.formContainer}>
        <div className={styles.formHeader}>
          <div className={styles.icon}>🔐</div>
          <h2>Nueva Contraseña</h2>
          {userInfo && (
            <p>Establece una nueva contraseña para <strong>{userInfo.storeTitle}</strong></p>
          )}
        </div>

        {alert.show && (
          <div className={`${styles.alert} ${styles[alert.type]}`}>
            {alert.message}
          </div>
        )}

        <form className={styles.form} onSubmit={handleSubmit}>
          {/* Nueva Contraseña */}
          <div className={styles.formGroup}>
            <label>
              Nueva Contraseña <span className={styles.required}>*</span>
            </label>
            <div className={styles.inputWrapper}>
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Mínimo 6 caracteres"
                disabled={loading}
              />
              <button
                type="button"
                className={styles.toggleButton}
                onClick={() => setShowPassword(!showPassword)}
                disabled={loading}
              >
                {showPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {errors.password && <span className={styles.error}>{errors.password}</span>}

            {/* Barra de fortaleza */}
            {formData.password && (
              <div className={styles.strengthBar}>
                <div className={styles.strengthBarTrack}>
                  <div
                    className={styles.strengthBarFill}
                    style={{
                      width: `${passwordStrength.strength}%`,
                      backgroundColor: passwordStrength.color
                    }}
                  />
                </div>
                <span className={styles.strengthLabel} style={{ color: passwordStrength.color }}>
                  Fortaleza: {passwordStrength.label}
                </span>
              </div>
            )}

            {/* Requisitos */}
            <div className={styles.requirements}>
              <div className={styles.requirementsTitle}>La contraseña debe tener al menos:</div>
              <ul className={styles.requirementsList}>
                <li className={`${styles.requirement} ${formData.password.length >= 6 ? styles.valid : ''}`}>
                  <span className={styles.checkIcon}>{formData.password.length >= 6 ? '✓' : '○'}</span>
                  Al menos 6 caracteres
                </li>
                <li className={`${styles.requirement} ${/(?=.*[@$!%*?&#])/.test(formData.password) ? styles.valid : ''}`}>
                  <span className={styles.checkIcon}>{/(?=.*[@$!%*?&#])/.test(formData.password) ? '✓' : '○'}</span>
                  Al menos 1 carácter especial (@, *, %, /, etc.)
                </li>
                <li className={`${styles.requirement} ${/(?=.*[A-Z])/.test(formData.password) ? styles.valid : ''}`}>
                  <span className={styles.checkIcon}>{/(?=.*[A-Z])/.test(formData.password) ? '✓' : '○'}</span>
                  Una letra mayúscula
                </li>
                <li className={`${styles.requirement} ${/(?=.*\d)/.test(formData.password) ? styles.valid : ''}`}>
                  <span className={styles.checkIcon}>{/(?=.*\d)/.test(formData.password) ? '✓' : '○'}</span>
                  Un número
                </li>
              </ul>
            </div>
          </div>

          {/* Confirmar Contraseña */}
          <div className={styles.formGroup}>
            <label>
              Confirmar Contraseña <span className={styles.required}>*</span>
            </label>
            <div className={styles.inputWrapper}>
              <input
                type={showConfirmPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Repite tu nueva contraseña"
                disabled={loading}
              />
              <button
                type="button"
                className={styles.toggleButton}
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                disabled={loading}
              >
                {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
              </button>
            </div>
            {errors.confirmPassword && <span className={styles.error}>{errors.confirmPassword}</span>}
            {formData.confirmPassword && formData.password === formData.confirmPassword && (
              <span className={styles.matchIndicator}>
                ✓ Las contraseñas coinciden
              </span>
            )}
          </div>

          {/* Botón submit */}
          <button type="submit" className={styles.submitButton} disabled={loading}>
            {loading ? (
              <>
                <div className={styles.spinner}></div>
                Estableciendo...
              </>
            ) : (
              <>
                ✓ Establecer Nueva Contraseña
              </>
            )}
          </button>
        </form>

        <div className={styles.backLink}>
          <button onClick={() => router.push('/login')} disabled={loading}>
            ← Volver al login
          </button>
        </div>
      </div>
    </div>
  )
}