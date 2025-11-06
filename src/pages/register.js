import { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import Link from 'next/link';
import PlanSelector from '../components/common/PlanSelector';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';
import styles from '../styles/Register.module.css';
import Layout from '../components/layout/Layout';
import { Form, Button } from 'react-bootstrap'

// ✅ Función para scroll automático
const scrollToTop = () => {
    if (typeof window !== 'undefined') {
        setTimeout(() => {
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            })
        }, 100)
    }
}

// ✅ Función para convertir nombre a URL (solo para preview)
const convertToUrlPreview = (text) => {
    return text
        .toLowerCase()
        .trim()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ñ/g, 'n')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/\s+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
}

export default function Register() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);
    const [showTermsModal, setShowTermsModal] = useState(false);

    // Plan seleccionado
    const [selectedPlan, setSelectedPlan] = useState('free');

    // Datos de facturación
    const [nombre, setNombre] = useState('');
    const [apellido, setApellido] = useState('');
    const [telefono, setTelefono] = useState('');
    const [condicionIva, setCondicionIva] = useState('');
    const [razonSocial, setRazonSocial] = useState('');
    const [dniCuit, setDniCuit] = useState('');
    const [domicilio, setDomicilio] = useState('');

    // Datos de tienda
    const [storeName, setStoreName] = useState('');
    const [storeNamePreview, setStoreNamePreview] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [acceptedTerms, setAcceptedTerms] = useState(false);

    // ✅ NUEVO: Estados para mostrar/ocultar contraseñas
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // ✅ NUEVO: Estados para errores individuales
    const [errors, setErrors] = useState({});

    // Precio plan full
    const [priceFullPlan, setPriceFullPlan] = useState(17000);

    const handlePlanChange = (plan) => {
        setSelectedPlan(plan);
        setError('');
    };

    // ✅ Actualizar preview de URL mientras escribe
    useEffect(() => {
        if (storeName) {
            setStoreNamePreview(convertToUrlPreview(storeName));
        } else {
            setStoreNamePreview('');
        }
    }, [storeName]);

    // ✅ Autocompletar Razón Social cuando selecciona Consumidor Final
    useEffect(() => {
        if (selectedPlan === 'full' && condicionIva === 'Consumidor Final') {
            setRazonSocial('Consumidor Final');
        }
    }, [condicionIva, selectedPlan]);

    // ✅ NUEVO: Función para calcular fortaleza de contraseña
    const getPasswordStrength = () => {
        if (!password) return { strength: 0, label: '', color: '' }

        let strength = 0
        if (password.length >= 6) strength++
        if (password.length >= 8) strength++
        if (/(?=.*[@$!%*?&#])/.test(password)) strength++
        if (/(?=.*[A-Z])/.test(password)) strength++
        if (/(?=.*\d)/.test(password)) strength++

        if (strength <= 2) return { strength: 33, label: 'Débil', color: '#ef4444' }
        if (strength <= 4) return { strength: 66, label: 'Media', color: '#f59e0b' }
        return { strength: 100, label: 'Fuerte', color: '#10b981' }
    }

    const passwordStrength = getPasswordStrength();

    // ✅ MEJORADO: Validación de formulario
    const validateForm = () => {
        const newErrors = {};

        // Validar campos de facturación
        if (!nombre.trim()) {
            newErrors.nombre = 'El nombre es requerido';
        }

        if (!apellido.trim()) {
            newErrors.apellido = 'El apellido es requerido';
        }

        if (!telefono.trim()) {
            newErrors.telefono = 'El teléfono es requerido';
        }

        if (!dniCuit.trim()) {
            newErrors.dniCuit = 'El DNI/CUIT es requerido';
        } else if (/[.-]/.test(dniCuit)) {
            newErrors.dniCuit = 'El DNI/CUIT no debe contener puntos ni guiones';
        }

        // Validar campos según el plan
        if (selectedPlan === 'full') {
            if (!condicionIva) {
                newErrors.condicionIva = 'Debe seleccionar una condición de IVA';
            }

            if (!razonSocial.trim()) {
                newErrors.razonSocial = 'La razón social es requerida';
            }

            if (!domicilio.trim()) {
                newErrors.domicilio = 'El domicilio es requerido para el plan Full';
            }
        }

        // Validar nombre de tienda
        if (!storeName.trim()) {
            newErrors.storeName = 'El nombre de tienda es requerido';
        } else if (storeName.trim().length < 3) {
            newErrors.storeName = 'El nombre de tienda debe tener al menos 3 caracteres';
        } else {
            const urlName = convertToUrlPreview(storeName);
            if (urlName.length < 3) {
                newErrors.storeName = 'El nombre de tienda debe tener al menos 3 caracteres válidos';
            }
        }

        // Validar email
        if (!email.trim()) {
            newErrors.email = 'El email es requerido';
        } else {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(email)) {
                newErrors.email = 'El formato del email no es válido';
            }
        }

        // ✅ MEJORADO: Validaciones estrictas de contraseña
        if (!password) {
            newErrors.password = 'La contraseña es obligatoria';
        } else if (password.length < 6) {
            newErrors.password = 'La contraseña debe tener al menos 6 caracteres';
        } else if (!/(?=.*[@$!%*?&#])/.test(password)) {
            newErrors.password = 'Debe contener al menos un carácter especial';
        } else if (!/(?=.*[A-Z])/.test(password)) {
            newErrors.password = 'Debe contener al menos una letra mayúscula';
        } else if (!/(?=.*\d)/.test(password)) {
            newErrors.password = 'Debe contener al menos un número';
        }

        // Validar confirmación de contraseña
        if (!confirmPassword) {
            newErrors.confirmPassword = 'Debes confirmar tu contraseña';
        } else if (password !== confirmPassword) {
            newErrors.confirmPassword = 'Las contraseñas no coinciden';
        }

        // Validar términos
        if (!acceptedTerms) {
            newErrors.terms = 'Debes aceptar los términos y condiciones';
        }

        setErrors(newErrors);

        if (Object.keys(newErrors).length > 0) {
            // Mostrar el primer error
            const firstError = Object.values(newErrors)[0];
            setError(firstError);
            scrollToTop();
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!validateForm()) {
            return;
        }

        setLoading(true);

        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    // Datos de facturación
                    nombre: nombre.trim(),
                    apellido: apellido.trim(),
                    telefono: telefono.trim(),
                    condicionIva: selectedPlan === 'full' ? condicionIva : 'Consumidor Final',
                    razonSocial: selectedPlan === 'full' ? razonSocial.trim() : 'CF',
                    dniCuit: dniCuit.trim(),
                    domicilio: selectedPlan === 'full' ? domicilio.trim() : 'N/A',
                    storeName: storeName.trim(),
                    email: email.trim().toLowerCase(),
                    password,
                    planType: selectedPlan
                }),
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || 'Error al crear la tienda');
            }

            setSuccess(true);
            scrollToTop();

            setTimeout(() => {
                router.push('/login');
            }, 3000);

        } catch (err) {
            setError(err.message);
            scrollToTop();
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className={styles.container}>
                <div className={styles.successContainer}>
                    <div className={styles.successIcon}>✓</div>
                    <h2>¡Tienda creada exitosamente!</h2>
                    <p>Te hemos enviado un email de verificación a <strong>{email}</strong></p>
                    <p>Por favor, verifica tu email para activar tu tienda.</p>
                    <p className={styles.redirectMessage}>
                        Serás redirigido al inicio de sesión en unos segundos...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <Layout title="Crear mi Tienda Digital | Registro">
            <div className={styles.container}>
                {/* Header */}
                <header className={styles.header}>
                    <div className={styles.headerContent}>
                        <h1 className={styles.logo} onClick={() => router.push('/')}>
                            Tu tienda digital en <span className={styles.highlight}>minutos</span>
                        </h1>
                        <button
                            className={styles.loginButton}
                            onClick={() => router.push('/login')}
                        >
                            Iniciar sesión
                        </button>
                    </div>
                </header>

                <div className={styles.content}>
                    {/* Plan Selector */}
                    <PlanSelector
                        selectedPlan={selectedPlan}
                        onPlanChange={handlePlanChange}
                        priceFullPlan={priceFullPlan}
                    />

                    {/* Formulario de Registro */}
                    <div className={styles.formContainer}>
                        <div className={styles.formHeader}>
                            <h2>Crear mi tienda digital</h2>
                            <p>Completa estos datos para comenzar</p>
                        </div>

                        {error && (
                            <Alert type="error" message={error} onClose={() => setError('')} />
                        )}

                        <form onSubmit={handleSubmit} className={styles.form}>
                            {/* Datos para Facturación */}
                            <div className={styles.section}>
                                <h3 className={styles.sectionTitle}>Datos para facturación</h3>

                                <div className={styles.formRow}>
                                    <div className={styles.formGroup}>
                                        <label htmlFor="nombre">
                                            Nombre <span className={styles.required}>*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id="nombre"
                                            value={nombre}
                                            onChange={(e) => setNombre(e.target.value)}
                                            placeholder="Tu nombre"
                                            required
                                            disabled={loading}
                                        />
                                    </div>

                                    <div className={styles.formGroup}>
                                        <label htmlFor="apellido">
                                            Apellido <span className={styles.required}>*</span>
                                        </label>
                                        <input
                                            type="text"
                                            id="apellido"
                                            value={apellido}
                                            onChange={(e) => setApellido(e.target.value)}
                                            placeholder="Tu apellido"
                                            required
                                            disabled={loading}
                                        />
                                    </div>
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="telefono">
                                        Teléfono/Móvil <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                        type="tel"
                                        id="telefono"
                                        value={telefono}
                                        onChange={(e) => setTelefono(e.target.value)}
                                        placeholder="Ej: 1145678900"
                                        required
                                        disabled={loading}
                                    />
                                </div>

                                {/* Condición IVA - Deshabilitado para FREE */}
                                <div className={styles.formGroup}>
                                    <label htmlFor="condicionIva">
                                        Condición de IVA {selectedPlan === 'full' && <span className={styles.required}>*</span>}
                                    </label>
                                    {selectedPlan === 'free' ? (
                                        <div className={styles.disabledField}>
                                            <input
                                                type="text"
                                                value="No requerido en versión gratuita"
                                                disabled
                                            />
                                            <span className={styles.fieldNote}>
                                                Este campo se habilitará al seleccionar la versión Full
                                            </span>
                                        </div>
                                    ) : (
                                        <select
                                            id="condicionIva"
                                            value={condicionIva}
                                            onChange={(e) => setCondicionIva(e.target.value)}
                                            required
                                            disabled={loading}
                                        >
                                            <option value="">Selecciona una opción</option>
                                            <option value="Consumidor Final">Consumidor Final</option>
                                            <option value="Responsable Inscripto">Responsable Inscripto</option>
                                            <option value="Monotributo">Monotributo</option>
                                            <option value="Exento">Exento</option>
                                        </select>
                                    )}
                                </div>

                                {/* Razón Social */}
                                <div className={styles.formGroup}>
                                    <label htmlFor="razonSocial">
                                        Razón Social {selectedPlan === 'full' && <span className={styles.required}>*</span>}
                                    </label>
                                    {selectedPlan === 'free' ? (
                                        <div className={styles.disabledField}>
                                            <input
                                                type="text"
                                                value="No requerido en versión gratuita"
                                                disabled
                                            />
                                            <span className={styles.fieldNote}>
                                                Este campo se habilitará al seleccionar la versión Full
                                            </span>
                                        </div>
                                    ) : (
                                        <>
                                            <input
                                                type="text"
                                                id="razonSocial"
                                                value={razonSocial}
                                                onChange={(e) => setRazonSocial(e.target.value)}
                                                placeholder={condicionIva === 'Responsable Inscripto' ? 'Nombre de la empresa' : 'Consumidor Final'}
                                                required
                                                disabled={loading || condicionIva === 'Consumidor Final'}
                                            />
                                            <span className={styles.fieldNote}>
                                                {condicionIva === 'Consumidor Final'
                                                    ? 'Autocompletado como "Consumidor Final"'
                                                    : 'Si no es responsable inscripto, por favor coloque CF (Consumidor Final)'}
                                            </span>
                                        </>
                                    )}
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="dniCuit">
                                        DNI/CUIT <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="dniCuit"
                                        value={dniCuit}
                                        onChange={(e) => setDniCuit(e.target.value)}
                                        placeholder="Sin puntos ni guiones"
                                        required
                                        disabled={loading}
                                    />
                                    <span className={styles.fieldNote}>
                                        Ingresa el número sin puntos ni guiones
                                    </span>
                                </div>

                                {/* Domicilio */}
                                <div className={styles.formGroup}>
                                    <label htmlFor="domicilio">
                                        Domicilio {selectedPlan === 'full' && <span className={styles.required}>*</span>}
                                    </label>
                                    {selectedPlan === 'free' ? (
                                        <div className={styles.disabledField}>
                                            <input
                                                type="text"
                                                value="No requerido en versión gratuita"
                                                disabled
                                            />
                                            <span className={styles.fieldNote}>
                                                Este campo se habilitará al seleccionar la versión Full
                                            </span>
                                        </div>
                                    ) : (
                                        <input
                                            type="text"
                                            id="domicilio"
                                            value={domicilio}
                                            onChange={(e) => setDomicilio(e.target.value)}
                                            placeholder="Calle, número, localidad, provincia"
                                            required
                                            disabled={loading}
                                        />
                                    )}
                                </div>
                            </div>

                            {/* Datos de la Tienda */}
                            <div className={styles.section}>
                                <h3 className={styles.sectionTitle}>Datos de tu tienda</h3>

                                <div className={styles.formGroup}>
                                    <label htmlFor="storeName">
                                        Nombre de tienda <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                        type="text"
                                        id="storeName"
                                        value={storeName}
                                        onChange={(e) => setStoreName(e.target.value)}
                                        placeholder="Ej: Mi Tienda Online"
                                        required
                                        disabled={loading}
                                    />
                                    <span className={styles.fieldNote}>
                                        • Este será el nombre público de tu tienda (no se admiten caracteres especiales como @, /, !, \, etc.)<br />
                                        • Con el nombre que seleccionaste, la dirección pública de tu tienda será "<strong>{storeNamePreview || 'mi-tienda'}</strong>". Ten en cuenta elegir un nombre fácil de recordar para tus clientes.
                                    </span>
                                </div>

                                <div className={styles.formGroup}>
                                    <label htmlFor="email">
                                        Email para administrar <span className={styles.required}>*</span>
                                    </label>
                                    <input
                                        type="email"
                                        id="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="tu@email.com"
                                        required
                                        disabled={loading}
                                    />
                                    <span className={styles.fieldNote}>
                                        Te enviaremos un email de verificación
                                    </span>
                                </div>
                            </div>

                            {/* ✅ SECCIÓN DE CONTRASEÑAS MEJORADA */}
                            <div style={{
                                maxWidth: '700px',
                                margin: '2rem auto 0',
                                padding: '2rem',
                                background: '#1e293b',
                                border: '2px solid #334155',
                                borderRadius: '16px'
                            }}>
                                <h3 style={{
                                    fontSize: '1.3rem',
                                    fontWeight: '700',
                                    color: '#6366f1',
                                    marginBottom: '1.5rem'
                                }}>
                                    Seguridad de la cuenta
                                </h3>

                                {/* ✅ CONTRASEÑA CON VALIDACIÓN MEJORADA */}
                                <div className={styles.formGroup}>
                                    <label htmlFor="password">
                                        Contraseña <span className={styles.required}>*</span>
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            id="password"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                            placeholder="Ingresa tu contraseña"
                                            required
                                            disabled={loading}
                                            style={{ paddingRight: '50px' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            disabled={loading}
                                            style={{
                                                position: 'absolute',
                                                right: '12px',
                                                top: '50%',
                                                transform: 'translateY(-50%)',
                                                background: 'transparent',
                                                border: 'none',
                                                color: '#94a3b8',
                                                cursor: 'pointer',
                                                fontSize: '1.2rem',
                                                padding: '0.25rem'
                                            }}
                                        >
                                            {showPassword ? '👁️' : '👁️‍🗨️'}
                                        </button>
                                    </div>
                                    {errors.password && <span className={styles.error}>{errors.password}</span>}

                                    {/* ✅ BARRA DE FORTALEZA */}
                                    {password && (
                                        <div style={{ marginTop: '0.75rem' }}>
                                            <div style={{
                                                height: '4px',
                                                backgroundColor: '#334155',
                                                borderRadius: '2px',
                                                overflow: 'hidden'
                                            }}>
                                                <div style={{
                                                    width: `${passwordStrength.strength}%`,
                                                    height: '100%',
                                                    backgroundColor: passwordStrength.color,
                                                    transition: 'all 0.3s ease',
                                                    borderRadius: '2px'
                                                }} />
                                            </div>
                                            <span style={{
                                                fontSize: '0.85rem',
                                                marginTop: '0.5rem',
                                                display: 'block',
                                                color: passwordStrength.color
                                            }}>
                                                Fortaleza: {passwordStrength.label}
                                            </span>
                                        </div>
                                    )}

                                    {/* ✅ REQUISITOS DE CONTRASEÑA */}
                                    <div style={{
                                        marginTop: '10px',
                                        padding: '12px',
                                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                                        borderRadius: '6px',
                                        borderLeft: '3px solid #6366f1'
                                    }}>
                                        <p style={{
                                            fontSize: '0.85rem',
                                            color: '#cccccc',
                                            margin: '0 0 8px 0',
                                            fontWeight: '500'
                                        }}>
                                            La contraseña debe contener:
                                        </p>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            fontSize: '0.85rem',
                                            margin: '6px 0',
                                            color: password.length >= 6 ? '#10b981' : '#999999'
                                        }}>
                                            <span style={{
                                                fontSize: '1rem',
                                                fontWeight: 'bold',
                                                minWidth: '20px',
                                                textAlign: 'center'
                                            }}>
                                                {password.length >= 6 ? '✓' : '○'}
                                            </span>
                                            <span>Al menos 6 caracteres</span>
                                        </div>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            fontSize: '0.85rem',
                                            margin: '6px 0',
                                            color: /(?=.*[@$!%*?&#])/.test(password) ? '#10b981' : '#999999'
                                        }}>
                                            <span style={{
                                                fontSize: '1rem',
                                                fontWeight: 'bold',
                                                minWidth: '20px',
                                                textAlign: 'center'
                                            }}>
                                                {/(?=.*[@$!%*?&#])/.test(password) ? '✓' : '○'}
                                            </span>
                                            <span>Al menos 1 carácter especial (@, *, %, /, etc.)</span>
                                        </div>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            fontSize: '0.85rem',
                                            margin: '6px 0',
                                            color: /(?=.*[A-Z])/.test(password) ? '#10b981' : '#999999'
                                        }}>
                                            <span style={{
                                                fontSize: '1rem',
                                                fontWeight: 'bold',
                                                minWidth: '20px',
                                                textAlign: 'center'
                                            }}>
                                                {/(?=.*[A-Z])/.test(password) ? '✓' : '○'}
                                            </span>
                                            <span>Una letra mayúscula</span>
                                        </div>
                                        <div style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            fontSize: '0.85rem',
                                            margin: '6px 0',
                                            color: /(?=.*\d)/.test(password) ? '#10b981' : '#999999'
                                        }}>
                                            <span style={{
                                                fontSize: '1rem',
                                                fontWeight: 'bold',
                                                minWidth: '20px',
                                                textAlign: 'center'
                                            }}>
                                                {/(?=.*\d)/.test(password) ? '✓' : '○'}
                                            </span>
                                            <span>Un número</span>
                                        </div>
                                    </div>
                                </div>

                                {/* ✅ CONFIRMAR CONTRASEÑA */}
                                <div className={styles.formGroup}>
                                    <label htmlFor="confirmPassword">
                                        Verificar contraseña <span className={styles.required}>*</span>
                                    </label>
                                    <div style={{ position: 'relative' }}>
                                        <input
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            id="confirmPassword"
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="Repite tu contraseña"
                                            required
                                            disabled={loading}
                                            style={{ paddingRight: '50px' }}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            disabled={loading}
                                            style={{
                                                position: 'absolute',
                                                right: '12px',
                                                top: '50%',
                                                transform: 'translateY(-50%)',
                                                background: 'transparent',
                                                border: 'none',
                                                color: '#94a3b8',
                                                cursor: 'pointer',
                                                fontSize: '1.2rem',
                                                padding: '0.25rem'
                                            }}
                                        >
                                            {showConfirmPassword ? '👁️' : '👁️‍🗨️'}
                                        </button>
                                    </div>
                                    {errors.confirmPassword && <span className={styles.error}>{errors.confirmPassword}</span>}
                                    {confirmPassword && password === confirmPassword && (
                                        <span style={{
                                            color: '#10b981',
                                            fontSize: '0.85rem',
                                            marginTop: '0.5rem',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '0.5rem'
                                        }}>
                                            <i className="bi bi-check-circle"></i>
                                            Las contraseñas coinciden
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Términos y Condiciones */}
                            <div className={styles.termsContainer}>
                                <label className={styles.checkboxLabel}>
                                    <input
                                        type="checkbox"
                                        checked={acceptedTerms}
                                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                                        disabled={loading}
                                    />
                                    <span>
                                        Acepto los{' '}
                                        <button
                                            type="button"
                                            className={styles.termsLink}
                                            onClick={() => setShowTermsModal(true)}
                                        >
                                            términos y condiciones
                                        </button>
                                        {' '}del servicio <span className={styles.required}>*</span>
                                    </span>
                                </label>
                            </div>

                            {/* Botón Submit */}
                            <button
                                type="submit"
                                className={styles.submitButton}
                                disabled={loading}
                            >
                                {loading ? (
                                    <>
                                        <LoadingSpinner />
                                        <span>Creando tienda...</span>
                                    </>
                                ) : (
                                    <>
                                        <span className={styles.buttonIcon}>🚀</span>
                                        <span>Crear mi tienda</span>
                                    </>
                                )}
                            </button>

                            {/* Link a login */}
                            <div className={styles.loginLink}>
                                <p>
                                    ¿Ya tienes una tienda creada?{' '}
                                    <Link href="/login">Iniciar sesión</Link>
                                </p>
                            </div>
                        </form>
                    </div>
                </div>

                
                {/* Modal de Términos - Sin cambios */}
                {showTermsModal && (
                    <div className={styles.modalOverlay} onClick={() => setShowTermsModal(false)}>
                        <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                            <div className={styles.modalHeader}>
                                <h2>
                                    <i className="bi bi-file-text me-2"></i>
                                    Términos y Condiciones
                                </h2>
                                <button
                                    className={styles.closeButton}
                                    onClick={() => setShowTermsModal(false)}
                                >
                                    ✕
                                </button>
                            </div>
                            <div className={styles.modalBody}>
                                <h3 style={{ color: 'var(--primary-color)', marginBottom: '1.5rem' }}>
                                    Términos y Condiciones de Uso - Publica Web
                                </h3>

                                <h4>1. Aceptación de los Términos</h4>
                                <p>
                                    Al utilizar Publica Web, aceptas estar vinculado por estos términos y condiciones.
                                    Si no estás de acuerdo con alguna parte de estos términos, no debes usar nuestro servicio.
                                    El uso continuado de la plataforma implica la aceptación total de estos términos.
                                </p>

                                <h4>2. Descripción del Servicio</h4>
                                <p>
                                    Publica Web proporciona una plataforma para crear tiendas digitales que pueden ser
                                    compartidas a través de WhatsApp y otras redes sociales. El servicio permite a los usuarios
                                    gestionar catálogos de productos, personalizar su tienda y compartir su contenido de forma
                                    rápida y sencilla.
                                </p>

                                <h4>3. Planes y Duración del Servicio</h4>
                                <p>
                                    <strong>Plan Gratuito (7 días):</strong> Acceso limitado por 7 días. Al finalizar el período,
                                    la tienda y todo su contenido serán eliminados automáticamente sin posibilidad de recuperación.
                                    No se enviará aviso previo antes de la eliminación.
                                </p>
                                <p>
                                    <strong>Plan Full (30 días):</strong> Acceso completo por 30 días con funcionalidades premium.
                                    Al finalizar el período sin renovación, la tienda será ocultada pero los datos se conservarán
                                    por 30 días adicionales para permitir la renovación. Pasado este tiempo, los datos serán
                                    eliminados permanentemente.
                                </p>

                                <h4>4. Registro de Cuenta</h4>
                                <p>
                                    Para utilizar nuestros servicios, debes registrarte proporcionando información veraz,
                                    actualizada y completa. Eres responsable de mantener la confidencialidad de tu contraseña
                                    y de todas las actividades que ocurran bajo tu cuenta. Debes notificarnos inmediatamente
                                    de cualquier uso no autorizado de tu cuenta.
                                </p>

                                <h4>5. Uso Aceptable</h4>
                                <p>
                                    Te comprometes a utilizar la plataforma únicamente para fines legales y de acuerdo con
                                    estos términos. Está prohibido:
                                </p>
                                <ul>
                                    <li>Publicar contenido ilegal, ofensivo o que viole derechos de terceros</li>
                                    <li>Usar el servicio para actividades fraudulentas o engañosas</li>
                                    <li>Intentar acceder a cuentas de otros usuarios</li>
                                    <li>Interferir con el funcionamiento normal de la plataforma</li>
                                    <li>Vender productos prohibidos por la ley</li>
                                </ul>

                                <h4>6. Responsabilidad del Contenido</h4>
                                <p>
                                    Eres el único responsable de todo el contenido que publiques en tu tienda, incluyendo
                                    descripciones de productos, imágenes, precios y cualquier otra información. Publica Web
                                    no se hace responsable por el contenido generado por los usuarios ni por las transacciones
                                    realizadas entre vendedores y compradores.
                                </p>

                                <h4>7. Limitaciones del Servicio</h4>
                                <p>
                                    El servicio se proporciona "tal cual" y "según disponibilidad". No garantizamos que el
                                    servicio esté disponible de forma ininterrumpida o libre de errores. Nos reservamos el
                                    derecho de modificar, suspender o discontinuar cualquier aspecto del servicio en cualquier
                                    momento, con o sin aviso previo.
                                </p>

                                <h4>8. Privacidad y Protección de Datos</h4>
                                <p>
                                    Nos comprometemos a proteger tu privacidad y la información de tus clientes de acuerdo
                                    con las leyes aplicables de protección de datos. Los datos personales serán tratados
                                    conforme a nuestra Política de Privacidad. No compartiremos tu información con terceros
                                    sin tu consentimiento expreso, excepto cuando sea requerido por ley.
                                </p>

                                <h4>9. Propiedad Intelectual</h4>
                                <p>
                                    Todo el contenido de la plataforma, incluyendo diseño, código, textos, gráficos y logotipos,
                                    es propiedad de Publica Web o de sus licenciantes y está protegido por leyes de propiedad
                                    intelectual. No puedes copiar, modificar o distribuir ningún contenido de la plataforma
                                    sin autorización previa por escrito.
                                </p>

                                <h4>10. Suspensión y Terminación</h4>
                                <p>
                                    Nos reservamos el derecho de suspender o cancelar tu cuenta en cualquier momento si
                                    determinamos que has violado estos términos o si tu conducta es perjudicial para otros
                                    usuarios o para la plataforma. Puedes cancelar tu cuenta en cualquier momento desde la
                                    configuración de tu perfil.
                                </p>

                                <h4>11. Modificaciones del Servicio y Términos</h4>
                                <p>
                                    Podemos modificar estos términos o el servicio en cualquier momento. Te notificaremos
                                    sobre cambios significativos a través del email registrado en tu cuenta. El uso continuado
                                    del servicio después de dichas modificaciones constituye tu aceptación de los nuevos términos.
                                </p>

                                <h4>12. Limitación de Responsabilidad</h4>
                                <p>
                                    En la máxima medida permitida por la ley, Publica Web no será responsable por daños
                                    indirectos, incidentales, especiales, consecuentes o punitivos, incluyendo pérdida de
                                    beneficios, datos o uso, derivados del uso o la imposibilidad de usar el servicio.
                                </p>

                                <h4>13. Legislación Aplicable</h4>
                                <p>
                                    Estos términos se regirán e interpretarán de acuerdo con las leyes de Argentina. Cualquier
                                    disputa relacionada con estos términos estará sujeta a la jurisdicción exclusiva de los
                                    tribunales de Argentina.
                                </p>

                                <h4>14. Contacto</h4>
                                <p>
                                    Si tienes preguntas sobre estos términos o necesitas soporte, puedes contactarnos a través de:
                                </p>
                                <ul>
                                    <li>Email: soporte@publicaweb.com</li>
                                    <li>Formulario de contacto en nuestra plataforma</li>
                                </ul>

                                <div style={{
                                    marginTop: '2rem',
                                    padding: '1rem',
                                    backgroundColor: 'rgba(139, 92, 246, 0.1)',
                                    borderRadius: '8px',
                                    borderLeft: '4px solid var(--primary-color)'
                                }}>
                                    <p style={{ margin: 0, fontSize: '0.9rem' }}>
                                        <strong>Última actualización:</strong> Octubre 2025<br />
                                        <strong>Versión:</strong> 2.0
                                    </p>
                                </div>
                            </div>
                            <div className={styles.modalFooter}>
                                <button
                                    className={styles.closeButtonSecondary}
                                    onClick={() => setShowTermsModal(false)}
                                >
                                    Cerrar
                                </button>
                                <button
                                    className={styles.acceptButton}
                                    onClick={() => {
                                        setAcceptedTerms(true);
                                        setShowTermsModal(false);
                                    }}
                                >
                                    <i className="bi bi-check-circle me-2"></i>
                                    Aceptar Términos
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Layout>
    );
}