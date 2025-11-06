import { useState, useEffect } from 'react'
import { useRouter } from 'next/router'
import { Container, Row, Col, Card, Table, Button, Badge, Modal, Form, Dropdown } from 'react-bootstrap'
import Layout from '../../components/layout/Layout'
import Alert from '../../components/common/Alert'
import LoadingSpinner from '../../components/common/LoadingSpinner'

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

export default function AdminDashboard() {
  const router = useRouter()
  const [admin, setAdmin] = useState(null)
  const [users, setUsers] = useState([])
  const [filteredUsers, setFilteredUsers] = useState([])
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState('')
  const [alert, setAlert] = useState({ show: false, type: '', message: '' })

  const [showEmailModal, setShowEmailModal] = useState(false)
  const [showEmailTypeModal, setShowEmailTypeModal] = useState(false)
  const [selectedUser, setSelectedUser] = useState(null)
  const [emailType, setEmailType] = useState('')
  const [emailSubject, setEmailSubject] = useState('')
  const [emailMessage, setEmailMessage] = useState('')
  const [isEmailSending, setIsEmailSending] = useState(false)

  const [showInfoModal, setShowInfoModal] = useState(false)

  const [emailAttachment, setEmailAttachment] = useState(null)
  const [isUploadingAttachment, setIsUploadingAttachment] = useState(false)

  const [showBackupModal, setShowBackupModal] = useState(false)
  const [showRestoreModal, setShowRestoreModal] = useState(false)
  const [isBackupLoading, setIsBackupLoading] = useState(false)
  const [isRestoreLoading, setIsRestoreLoading] = useState(false)
  const [backupFile, setBackupFile] = useState(null)
  const [restoreOptions, setRestoreOptions] = useState({
    cleanDatabase: false,
    skipPasswords: true
  })

  useEffect(() => {
    checkAdminAuth()
  }, [])

  useEffect(() => {
    applyFilter()
  }, [users, filter])

  const applyFilter = () => {
    let filtered = [...users]
    switch (filter) {
      case 'free':
        filtered = users.filter(u => u.planType === 'free')
        break
      case 'full':
        filtered = users.filter(u => u.planType === 'full')
        break
      case 'active':
        filtered = users.filter(u => !u.isBlocked && u.daysRemaining > 0)
        break
      case 'expired':
        filtered = users.filter(u => u.daysRemaining <= 0 || u.isBlocked)
        break
      case 'blocked':
        filtered = users.filter(u => u.isBlocked)
        break
      case 'pending':
        filtered = users.filter(u => u.upgradeRequestPending === true)
        break
      case 'no_permissions': // ✅ NUEVO FILTRO
        filtered = users.filter(u => !u.isEditingEnabled && u.isEmailVerified && !u.isBlocked)
        break
      default:
        filtered = users
    }
    setFilteredUsers(filtered)
  }

  const checkAdminAuth = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const adminData = localStorage.getItem('admin')
      if (!token || !adminData) {
        router.push('/admin/login')
        return
      }
      setAdmin(JSON.parse(adminData))
      await loadUsers()
    } catch (error) {
      console.error('Auth check error:', error)
      router.push('/admin/login')
    }
  }

  const loadUsers = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        },
      })

      if (response.ok) {
        const data = await response.json()
        const usersArray = Array.isArray(data) ? data : (data.users || [])
        setUsers(usersArray)
      } else {
        setAlert({ show: true, type: 'error', message: 'Error cargando usuarios' })
        scrollToTop()
      }
    } catch (error) {
      console.error('❌ Load users error:', error)
      setAlert({ show: true, type: 'error', message: 'Error de conexión' })
      scrollToTop()
    } finally {
      setLoading(false)
    }
  }

  const handleRenewPlan = async (userId) => {
    if (!confirm('¿Deseas agregar 30 días más a este usuario?')) return
    setActionLoading(userId)
    try {
      const response = await fetch('/api/admin/renew-plan', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify({ userId }),
      })
      const data = await response.json()
      if (response.ok) {
        setAlert({ show: true, type: 'success', message: `Plan renovado exitosamente. Usuario ahora tiene ${data.user.daysRemaining} días.` })
        scrollToTop()
        await loadUsers()
      } else {
        setAlert({ show: true, type: 'error', message: data.error || 'Error renovando plan' })
        scrollToTop()
      }
    } catch (error) {
      console.error('Renew plan error:', error)
      setAlert({ show: true, type: 'error', message: 'Error de conexión' })
      scrollToTop()
    } finally {
      setActionLoading('')
    }
  }

  const handleActivateFull = async (userId) => {
    if (!confirm('¿Confirmar que el pago fue recibido y activar el plan Full por 30 días?')) return

    setActionLoading(userId)
    try {
      const response = await fetch('/api/admin/activate-full', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify({ userId }),
      })

      const data = await response.json()

      if (response.ok) {
        setAlert({
          show: true,
          type: 'success',
          message: `✅ Plan Full activado exitosamente. Email de confirmación enviado al usuario.`
        })
        scrollToTop()
        await loadUsers()
      } else {
        setAlert({
          show: true,
          type: 'error',
          message: data.error || 'Error activando plan Full'
        })
        scrollToTop()
      }
    } catch (error) {
      console.error('Activate full error:', error)
      setAlert({
        show: true,
        type: 'error',
        message: 'Error de conexión al activar plan Full'
      })
      scrollToTop()
    } finally {
      setActionLoading('')
    }
  }

  const handleToggleEditing = async (userId, currentStatus) => {
    setActionLoading(userId)
    try {
      const response = await fetch('/api/admin/enable-editing', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify({ userId, enable: !currentStatus }),
      })
      const data = await response.json()
      if (response.ok) {
        setAlert({ show: true, type: 'success', message: data.message })
        scrollToTop()
        await loadUsers()
      } else {
        setAlert({ show: true, type: 'error', message: data.error || 'Error actualizando permisos' })
        scrollToTop()
      }
    } catch (error) {
      console.error('Toggle editing error:', error)
      setAlert({ show: true, type: 'error', message: 'Error de conexión' })
      scrollToTop()
    } finally {
      setActionLoading('')
    }
  }

  const handleDeactivateUser = async (userId) => {
    if (!confirm('¿Estás seguro de que quieres desactivar este usuario?\n\n⚠️ ESTO ELIMINARÁ:\n• Todas sus imágenes de Cloudinary\n• Todas sus cards de la base de datos\n• Desactivará completamente su tienda')) return

    setActionLoading(userId)
    try {
      const response = await fetch('/api/admin/delete-user', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify({ userId, deleteType: 'deactivate' }),
      })
      const data = await response.json()
      if (response.ok) {
        setAlert({
          show: true,
          type: 'success',
          message: `Usuario desactivado. ${data.imagesDeleted} imágenes y ${data.cardsDeleted} cards eliminadas.`
        })
        scrollToTop()
        await loadUsers()
      } else {
        setAlert({ show: true, type: 'error', message: data.error || 'Error desactivando usuario' })
        scrollToTop()
      }
    } catch (error) {
      console.error('Deactivate user error:', error)
      setAlert({ show: true, type: 'error', message: 'Error de conexión' })
      scrollToTop()
    } finally {
      setActionLoading('')
    }
  }

  const handleDeleteUser = async (userId) => {
    if (!confirm('🚨 ¿ELIMINAR COMPLETAMENTE este usuario?\n\nEsta acción NO se puede deshacer.\n\nEsto eliminará:\n• El usuario de la base de datos\n• Todas sus cards\n• Todas sus imágenes\n\nSolo usar para casos extremos.')) return
    if (!confirm('⚠️ CONFIRMACIÓN FINAL\n\n¿Estás 100% seguro de eliminar permanentemente todos los datos del usuario?')) return

    setActionLoading(userId)
    try {
      const response = await fetch('/api/admin/delete-user', {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify({ userId, deleteType: 'hard_delete' }),
      })
      const data = await response.json()
      if (response.ok) {
        setAlert({
          show: true,
          type: 'success',
          message: `Usuario eliminado completamente. ${data.imagesDeleted} imágenes y ${data.cardsDeleted} cards eliminadas.`
        })
        scrollToTop()
        await loadUsers()
      } else {
        setAlert({ show: true, type: 'error', message: data.error || 'Error eliminando usuario' })
        scrollToTop()
      }
    } catch (error) {
      console.error('Delete user error:', error)
      setAlert({ show: true, type: 'error', message: 'Error de conexión' })
      scrollToTop()
    } finally {
      setActionLoading('')
    }
  }

  const handleShowUserInfo = (user) => {
    setSelectedUser(user)
    setShowInfoModal(true)
  }

  const handleSendEmail = (user) => {
    setSelectedUser(user)
    setShowEmailTypeModal(true)
  }

  const handleEmailTypeSelection = (type) => {
    setEmailType(type)
    setShowEmailTypeModal(false)
    switch (type) {
      case 'verification':
        setEmailSubject('Verificación de email - Publica Web')
        setEmailMessage(`Hola,\n\nParece que aún no has verificado tu email para tu tienda "${selectedUser.storeTitle}".\n\nPara completar tu registro y comenzar a usar tu tienda, necesitas verificar tu dirección de email haciendo clic en el enlace que te enviamos.\n\nSi no recibiste el email original o el enlace expiró, este es un nuevo enlace de verificación:\n\n(El enlace se incluirá automáticamente cuando se envíe el email)\n\nSi tienes alguna consulta, no dudes en contactarnos.\n\nSaludos,\nEquipo Publica Web`)
        break
      case 'store_info':
        setEmailSubject(`Información sobre tu tienda ${selectedUser.storeTitle}`)
        setEmailMessage(`Hola, ya puedes comenzar a utilizar tu tienda digital "${selectedUser.storeTitle}".\n\nPara poder comenzar a utilizarla debes ingresar al siguiente enlace:\nhttp://localhost:3000/${selectedUser.storeName}/login y allí ingresar con tu dirección de mail y contraseña con la que diste de alta tu usuario.\n\nRecuerda no pasar ésta información a ninguna persona, ya que con ella tendrán acceso a la administración de toda tu tienda.\n\nEl enlace público para compartir en tus redes y estado de WhatsApp es:\nhttp://localhost:3000/${selectedUser.storeName}\n\nSi tienes alguna consulta, no dudes en contactarnos.\n\nSaludos de parte del Equipo Publica Web.`)
        break
      case 'custom':
        setEmailSubject('Mensaje de Publica Web')
        setEmailMessage(`Hola,\n\n[Escribe aquí tu mensaje personalizado]\n\n`)
        break
    }
    setShowEmailModal(true)
  }

  const handleFileAttachment = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      setAlert({ show: true, type: 'error', message: 'El archivo es demasiado grande. Máximo 5MB.' })
      scrollToTop()
      return
    }

    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/png',
      'image/jpg',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ]

    if (!allowedTypes.includes(file.type)) {
      setAlert({ show: true, type: 'error', message: 'Tipo de archivo no permitido. Solo PDF, imágenes y documentos de Word.' })
      scrollToTop()
      return
    }

    setIsUploadingAttachment(true)

    try {
      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })

      setEmailAttachment({
        name: file.name,
        type: file.type,
        size: file.size,
        data: base64
      })

      setAlert({ show: true, type: 'success', message: `Archivo "${file.name}" cargado correctamente` })
      scrollToTop()
    } catch (error) {
      console.error('Error loading file:', error)
      setAlert({ show: true, type: 'error', message: 'Error al cargar el archivo' })
      scrollToTop()
    } finally {
      setIsUploadingAttachment(false)
    }
  }

  const handleSendEmailAction = async () => {
    if (!selectedUser) return
    setIsEmailSending(true)
    try {
      let response
      if (emailType === 'verification') {
        response = await fetch('/api/admin/resend-verification', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
          },
          body: JSON.stringify({
            userId: selectedUser.id,
            email: selectedUser.email,
            storeName: selectedUser.storeName,
            storeTitle: selectedUser.storeTitle
          }),
        })
      } else {
        response = await fetch('/api/admin/send-email', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
          },
          body: JSON.stringify({
            userId: selectedUser.id,
            email: selectedUser.email,
            storeName: selectedUser.storeName,
            storeTitle: selectedUser.storeTitle,
            emailSubject,
            emailMessage,
            emailType,
            to: selectedUser.email,
            subject: emailSubject,
            message: emailMessage,
            userName: selectedUser.storeTitle,
            attachment: emailAttachment
          }),
        })
      }
      const data = await response.json()
      if (response.ok) {
        setAlert({ show: true, type: 'success', message: `Email ${emailType === 'verification' ? 'de verificación' : ''} enviado exitosamente a ${selectedUser.email}` })
        scrollToTop()
        setShowEmailModal(false)
        setEmailType('')
        setEmailSubject('')
        setEmailMessage('')
        setEmailAttachment(null)
        if (emailType === 'verification') {
          await loadUsers()
        }
      } else {
        throw new Error(data.error || 'Error enviando el email')
      }
    } catch (error) {
      console.error('Error sending email:', error)
      setAlert({ show: true, type: 'error', message: 'Error enviando email: ' + error.message })
      scrollToTop()
    } finally {
      setIsEmailSending(false)
    }
  }

  const handleCreateBackup = async () => {
    setIsBackupLoading(true)
    try {
      const response = await fetch('/api/admin/backup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify({ action: 'create' }),
      })
      if (response.ok) {
        const backupText = await response.text()
        const blob = new Blob([backupText], { type: 'application/json' })
        const url = window.URL.createObjectURL(blob)
        const link = document.createElement('a')
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
        link.href = url
        link.download = `publica-web-backup-${timestamp}.json`
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
        window.URL.revokeObjectURL(url)
        setAlert({ show: true, type: 'success', message: 'Backup creado y descargado exitosamente' })
        scrollToTop()
      } else {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Error creando backup')
      }
    } catch (error) {
      console.error('Error creating backup:', error)
      setAlert({ show: true, type: 'error', message: 'Error creando backup: ' + error.message })
      scrollToTop()
    } finally {
      setIsBackupLoading(false)
      setShowBackupModal(false)
    }
  }

  const handleFileUpload = (event) => {
    const file = event.target.files[0]
    if (file && file.type === 'application/json') {
      setBackupFile(file)
    } else {
      setAlert({ show: true, type: 'error', message: 'Por favor selecciona un archivo JSON válido' })
      scrollToTop()
    }
  }

  const handleRestoreBackup = async () => {
    if (!backupFile) {
      setAlert({ show: true, type: 'error', message: 'Por favor selecciona un archivo de backup' })
      scrollToTop()
      return
    }
    setIsRestoreLoading(true)
    try {
      const fileContent = await backupFile.text()
      const backupData = JSON.parse(fileContent)
      const response = await fetch('/api/admin/backup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
        },
        body: JSON.stringify({ action: 'restore', backupData, options: restoreOptions }),
      })
      const result = await response.json()
      if (response.ok) {
        setAlert({ show: true, type: 'success', message: `Base de datos restaurada exitosamente. ${result.restored.users} usuarios y ${result.restored.cards} productos restaurados.` })
        scrollToTop()
        await loadUsers()
      } else {
        throw new Error(result.error || 'Error restaurando backup')
      }
    } catch (error) {
      console.error('Error restoring backup:', error)
      setAlert({ show: true, type: 'error', message: 'Error restaurando backup: ' + error.message })
      scrollToTop()
    } finally {
      setIsRestoreLoading(false)
      setShowRestoreModal(false)
      setBackupFile(null)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('admin')
    router.push('/admin/login')
  }

  const getPlanBadge = (user) => {
    if (user.planType === 'free') {
      return <Badge bg="warning" className="text-dark">FREE</Badge>
    }
    return <Badge bg="primary">FULL</Badge>
  }

  const getDaysRemainingBadge = (user) => {
    if (user.isBlocked) {
      return <Badge bg="danger">Bloqueado</Badge>
    }

    const days = user.daysRemaining

    if (days === -1) {
      return <Badge bg="secondary">No iniciado</Badge>
    }

    if (days <= 0) {
      return <Badge bg="danger">Expirado</Badge>
    } else if (days <= 3) {
      return <Badge bg="danger">{days}d</Badge>
    } else if (days <= 7) {
      return <Badge bg="warning" className="text-dark">{days}d</Badge>
    } else {
      return <Badge bg="success">{days}d</Badge>
    }
  }

  const getStatusBadge = (user) => {
    if (user.isBlocked) {
      return <Badge bg="danger">Bloqueado</Badge>
    }
    if (!user.isEmailVerified) {
      return <Badge bg="warning" className="text-dark">Email no verificado</Badge>
    }
    if (!user.isEditingEnabled) {
      return <Badge bg="secondary">Sin permisos</Badge>
    }
    if (user.daysRemaining <= 0) {
      return <Badge bg="danger">Expirado</Badge>
    }
    return <Badge bg="success">Activo</Badge>
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (loading) {
    return (
      <Layout title="Panel de Administración">
        <Container className="py-5">
          <LoadingSpinner size="lg" text="Cargando panel de administración..." />
        </Container>
      </Layout>
    )
  }

  return (
    <Layout title="Panel de Administración - Publica Web">
      <Container className="py-4">
        {/* ✅ HEADER RESPONSIVE */}
        <div className="dashboard-header-container mb-4">
          <div className="dashboard-header-content">
            <div className="dashboard-title-section">
              <h1 className="h2 text-light fw-bold mb-1">
                <i className="bi bi-shield-lock me-2" style={{ color: 'var(--danger-color)' }}></i>
                Panel de Administración
              </h1>
              <p className="text-muted mb-0">Gestión de usuarios y tiendas</p>
            </div>
            <div className="dashboard-actions-section">
              <span className="text-muted admin-email">
                <i className="bi bi-person-circle me-1"></i>
                {admin?.email}
              </span>
              <Button
                variant="outline-warning"
                size="sm"
                onClick={() => setShowBackupModal(true)}
                title="Gestión de Backup"
              >
                <i className="bi bi-cloud-arrow-down me-1"></i>
                Backup
              </Button>
              <Button
                variant="outline-danger"
                size="sm"
                onClick={handleLogout}
              >
                <i className="bi bi-box-arrow-right me-1"></i>
                Salir
              </Button>
            </div>
          </div>
        </div>

        {alert.show && (
          <Alert type={alert.type} message={alert.message} dismissible onClose={() => setAlert({ show: false, type: '', message: '' })} />
        )}

        {/* Cards de estadísticas */}
        <Row className="mb-4">
          {/* Total Usuarios */}
          <Col lg={3} md={6} className="mb-3">
            <Card className="card-custom text-center" style={{ borderColor: 'var(--primary-color)' }}>
              <Card.Body>
                <div style={{ fontSize: '3rem', color: 'var(--primary-color)' }}>
                  <i className="bi bi-people"></i>
                </div>
                <h2 className="text-light mt-2">{users.length}</h2>
                <p className="text-muted mb-0">Total Usuarios</p>
              </Card.Body>
            </Card>
          </Col>

          {/* Usuarios Free */}
          <Col lg={3} md={6} className="mb-3">
            <Card className="card-custom text-center" style={{ borderColor: '#f59e0b' }}>
              <Card.Body>
                <div style={{ fontSize: '3rem', color: '#f59e0b' }}>
                  <i className="bi bi-gift"></i>
                </div>
                <h2 className="text-light mt-2">{users.filter(u => u.planType === 'free').length}</h2>
                <p className="text-muted mb-0">Usuarios Free</p>
              </Card.Body>
            </Card>
          </Col>

          {/* Usuarios Full */}
          <Col lg={3} md={6} className="mb-3">
            <Card className="card-custom text-center" style={{ borderColor: '#3b82f6' }}>
              <Card.Body>
                <div style={{ fontSize: '3rem', color: '#3b82f6' }}>
                  <i className="bi bi-star"></i>
                </div>
                <h2 className="text-light mt-2">{users.filter(u => u.planType === 'full').length}</h2>
                <p className="text-muted mb-0">Usuarios Full</p>
              </Card.Body>
            </Card>
          </Col>

          {/* Bloqueados/Expirados */}
          <Col lg={3} md={6} className="mb-3">
            <Card className="card-custom text-center" style={{ borderColor: '#ef4444' }}>
              <Card.Body>
                <div style={{ fontSize: '3rem', color: '#ef4444' }}>
                  <i className="bi bi-exclamation-triangle"></i>
                </div>
                <h2 className="text-light mt-2">{users.filter(u => u.isBlocked).length}</h2>
                <p className="text-muted mb-0">Bloqueados/Expirados</p>
              </Card.Body>
            </Card>
          </Col>

          {/* ✅ NUEVA: Usuarios Sin Permisos */}
          <Col lg={3} md={6} className="mb-3">
            <Card className="card-custom text-center" style={{ borderColor: '#9ca3af' }}>
              <Card.Body>
                <div style={{ fontSize: '3rem', color: '#9ca3af' }}>
                  <i className="bi bi-person-slash"></i>
                </div>
                <h2 className="text-light mt-2">{users.filter(u => !u.isEditingEnabled && u.isEmailVerified && !u.isBlocked).length}</h2>
                <p className="text-muted mb-0">Sin Permisos</p>
              </Card.Body>
            </Card>
          </Col>

          {/* Solicitudes Full Pendientes */}
          <Col lg={3} md={6} className="mb-3">
            <Card className="card-custom text-center" style={{ borderColor: '#fbbf24', background: 'linear-gradient(135deg, rgba(251, 191, 36, 0.1), rgba(245, 158, 11, 0.1))' }}>
              <Card.Body>
                <div style={{ fontSize: '3rem', color: '#fbbf24', position: 'relative' }}>
                  <i className="bi bi-star-fill"></i>
                  {users.filter(u => u.upgradeRequestPending).length > 0 && (
                    <span style={{
                      position: 'absolute',
                      top: '-5px',
                      right: '35%',
                      background: '#ef4444',
                      color: 'white',
                      borderRadius: '50%',
                      width: '28px',
                      height: '28px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '16px',
                      fontWeight: 'bold',
                      border: '2px solid var(--darker-bg)',
                      animation: 'pulse 2s infinite'
                    }}>
                      !
                    </span>
                  )}
                </div>
                <h2 className="text-light mt-2">{users.filter(u => u.upgradeRequestPending).length}</h2>
                <p className="text-muted mb-0">Solicitudes Full Pendientes</p>
                {users.filter(u => u.upgradeRequestPending).length > 0 && (
                  <small className="text-warning d-block mt-2">
                    <i className="bi bi-clock me-1"></i>
                    Requieren atención
                  </small>
                )}
              </Card.Body>
            </Card>
          </Col>
        </Row>

        <style jsx global>{`
          @keyframes pulse {
            0%, 100% {
              opacity: 1;
              transform: scale(1);
            }
            50% {
              opacity: 0.8;
              transform: scale(1.1);
            }
          }
        `}</style>

        {/* Tabla de Gestión de Usuarios */}
        <Card className="card-custom">
          <Card.Header style={{ backgroundColor: 'var(--darker-bg)', borderColor: 'var(--border-color)' }}>
            <div className="d-flex justify-content-between align-items-center">
              <h5 className="text-light mb-0">
                <i className="bi bi-table me-2"></i>
                Gestión de Usuarios
              </h5>
              <Dropdown>
                <Dropdown.Toggle variant="outline-primary" id="dropdown-filter">
                  <i className="bi bi-funnel me-2"></i>
                  Filtrar: {filter === 'all' ? 'Todos' :
                    filter === 'free' ? 'Plan Free' :
                      filter === 'full' ? 'Plan Full' :
                        filter === 'blocked' ? 'Bloqueados' :
                          filter === 'pending' ? 'Solicitudes Full' :
                            filter === 'no_permissions' ? 'Sin Permisos' : 'Todos'}
                </Dropdown.Toggle>

                <Dropdown.Menu>
                  <Dropdown.Item onClick={() => setFilter('all')}>
                    <i className="bi bi-people me-2"></i>
                    Todos los usuarios
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={() => setFilter('no_permissions')}>
                    <i className="bi bi-person-slash me-2" style={{ color: '#9ca3af' }}></i>
                    Sin Permisos
                    {users.filter(u => !u.isEditingEnabled && u.isEmailVerified && !u.isBlocked).length > 0 && (
                      <Badge bg="secondary" className="ms-2">
                        {users.filter(u => !u.isEditingEnabled && u.isEmailVerified && !u.isBlocked).length}
                      </Badge>
                    )}
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={() => setFilter('free')}>
                    <i className="bi bi-gift me-2" style={{ color: '#f59e0b' }}></i>
                    Plan Free
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => setFilter('full')}>
                    <i className="bi bi-star me-2" style={{ color: '#3b82f6' }}></i>
                    Plan Full
                  </Dropdown.Item>
                  <Dropdown.Item onClick={() => setFilter('blocked')}>
                    <i className="bi bi-exclamation-triangle me-2" style={{ color: '#ef4444' }}></i>
                    Bloqueados/Expirados
                  </Dropdown.Item>
                  <Dropdown.Divider />
                  <Dropdown.Item onClick={() => setFilter('pending')}>
                    <i className="bi bi-star-fill me-2" style={{ color: '#fbbf24' }}></i>
                    Solicitudes Full Pendientes
                    {users.filter(u => u.upgradeRequestPending).length > 0 && (
                      <Badge bg="warning" className="ms-2">
                        {users.filter(u => u.upgradeRequestPending).length}
                      </Badge>
                    )}
                  </Dropdown.Item>
                </Dropdown.Menu>
              </Dropdown>
            </div>
          </Card.Header>
          <Card.Body className="p-0">
            <div className="table-responsive">
              <Table className="table-dark table-hover mb-0">
                <thead style={{ backgroundColor: 'var(--darker-bg)' }}>
                  <tr>
                    <th>Tienda</th>
                    <th>Email</th>
                    <th>Plan</th>
                    <th>Días Rest.</th>
                    <th>Días Venc.</th>
                    <th>Estado</th>
                    <th>Cards</th>
                    <th>Registro</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="text-center py-4 text-muted">
                        No hay usuarios que coincidan con el filtro
                      </td>
                    </tr>
                  ) : (
                    filteredUsers.map((user) => {
                      const daysExpired = user.isBlocked && user.planEndDate
                        ? Math.floor((new Date() - new Date(user.planEndDate)) / (1000 * 60 * 60 * 24))
                        : 0;

                      return (
                        <tr key={user.id}>
                          <td>
                            <div>
                              <strong className="text-light">{user.storeTitle}</strong>
                              <br />
                              <small className="text-muted">
                                <a
                                  href={user.storeUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-decoration-none"
                                  style={{ color: 'var(--primary-color)' }}
                                >
                                  /{user.storeName}
                                </a>
                              </small>
                            </div>
                          </td>
                          <td className="text-muted">{user.email}</td>
                          <td>{getPlanBadge(user)}</td>
                          <td>{getDaysRemainingBadge(user)}</td>
                          <td>
                            {daysExpired > 0 ? (
                              <Badge
                                bg="danger"
                                style={{
                                  fontSize: '0.9rem',
                                  padding: '0.4rem 0.6rem',
                                  fontWeight: 'bold'
                                }}
                              >
                                -{daysExpired}
                              </Badge>
                            ) : (
                              <span className="text-muted">-</span>
                            )}
                          </td>
                          <td>{getStatusBadge(user)}</td>
                          <td>
                            <Badge bg="info">{user.cardsCount}</Badge>
                          </td>
                          <td className="text-muted" style={{ fontSize: '0.85rem' }}>
                            {formatDate(user.createdAt)}
                          </td>
                          <td>
                            <div className="d-flex gap-2 flex-wrap">
                              {user.upgradeRequestPending && (
                                <Button
                                  size="sm"
                                  variant="warning"
                                  onClick={() => handleActivateFull(user.id)}
                                  disabled={actionLoading === user.id}
                                  title="Activar Plan Full (Solicitud pendiente)"
                                  style={{
                                    position: 'relative',
                                    minWidth: '38px'
                                  }}
                                >
                                  <i className="bi bi-star-fill"></i>
                                  <span style={{
                                    position: 'absolute',
                                    top: '-8px',
                                    right: '-8px',
                                    background: '#ef4444',
                                    color: 'white',
                                    borderRadius: '50%',
                                    width: '18px',
                                    height: '18px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '12px',
                                    fontWeight: 'bold',
                                    border: '2px solid white'
                                  }}>
                                    !
                                  </span>
                                </Button>
                              )}

                              <Button
                                size="sm"
                                variant="outline-info"
                                onClick={() => handleShowUserInfo(user)}
                                title="Ver datos de facturación"
                              >
                                <i className="bi bi-info-circle"></i>
                              </Button>

                              <Button
                                size="sm"
                                variant="outline-success"
                                onClick={() => handleRenewPlan(user.id)}
                                disabled={actionLoading === user.id}
                                title="Renovar plan (+30 días)"
                              >
                                {actionLoading === user.id ? (
                                  <div className="spinner-border spinner-border-sm" role="status"></div>
                                ) : (
                                  <i className="bi bi-arrow-repeat"></i>
                                )}
                              </Button>

                              <Button
                                size="sm"
                                variant={user.isEditingEnabled ? "warning" : "success"}
                                onClick={() => handleToggleEditing(user.id, user.isEditingEnabled)}
                                disabled={actionLoading === user.id || !user.isEmailVerified}
                                title={!user.isEmailVerified ? "Email no verificado" : "Toggle permisos de edición"}
                              >
                                <i className={`bi ${user.isEditingEnabled ? 'bi-pause' : 'bi-play'}`}></i>
                              </Button>

                              <Button
                                size="sm"
                                variant="outline-primary"
                                onClick={() => handleSendEmail(user)}
                                title="Enviar email"
                              >
                                <i className="bi bi-envelope"></i>
                              </Button>

                              <Button
                                size="sm"
                                variant="outline-warning"
                                onClick={() => handleDeactivateUser(user.id)}
                                disabled={actionLoading === user.id}
                                title="Desactivar usuario y limpiar imágenes"
                              >
                                <i className="bi bi-person-x"></i>
                              </Button>

                              {!user.isAdmin ? (
                                <Button
                                  size="sm"
                                  variant="outline-danger"
                                  onClick={() => handleDeleteUser(user.id)}
                                  disabled={actionLoading === user.id || user.cardsCount > 0 || !user.isBlocked}
                                  title={
                                    user.cardsCount > 0
                                      ? `⚠️ Primero desactiva el usuario para eliminar sus ${user.cardsCount} cards`
                                      : !user.isBlocked
                                        ? "⚠️ Primero desactiva el usuario antes de eliminarlo"
                                        : "Eliminar usuario completamente de la base de datos"
                                  }
                                  style={{
                                    opacity: (user.cardsCount > 0 || !user.isBlocked) ? 0.5 : 1,
                                    cursor: (user.cardsCount > 0 || !user.isBlocked) ? 'not-allowed' : 'pointer'
                                  }}
                                >
                                  <i className="bi bi-trash"></i>
                                </Button>
                              ) : (
                                <span className="text-muted small">Admin</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })
                  )}
                </tbody>
              </Table>
            </div>
          </Card.Body>
        </Card>

        {/* MODAL DE INFORMACIÓN DEL USUARIO */}
        <Modal show={showInfoModal} onHide={() => setShowInfoModal(false)} centered size="lg">
          <Modal.Header closeButton style={{ backgroundColor: 'var(--darker-bg)', borderColor: 'var(--border-color)' }}>
            <Modal.Title className="text-light">
              <i className="bi bi-person-badge me-2"></i>
              Datos de Facturación - {selectedUser?.storeTitle}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ backgroundColor: 'var(--dark-bg)' }}>
            {selectedUser && (
              <Row className="g-4">
                <Col md={6}>
                  <div className="mb-3">
                    <label className="text-muted small">Nombre</label>
                    <p className="text-light mb-0">
                      <strong>{selectedUser.nombre || 'No registrado'}</strong>
                    </p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="text-muted small">Apellido</label>
                    <p className="text-light mb-0">
                      <strong>{selectedUser.apellido || 'No registrado'}</strong>
                    </p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="text-muted small">Teléfono</label>
                    <p className="text-light mb-0">
                      <strong>{selectedUser.telefono || 'No registrado'}</strong>
                    </p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="text-muted small">DNI / CUIT</label>
                    <p className="text-light mb-0">
                      <strong>{selectedUser.dniCuit || 'No registrado'}</strong>
                    </p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="text-muted small">Condición IVA</label>
                    <p className="text-light mb-0">
                      <strong>{selectedUser.condicionIva || 'No registrado'}</strong>
                    </p>
                  </div>
                </Col>
                <Col md={6}>
                  <div className="mb-3">
                    <label className="text-muted small">Razón Social</label>
                    <p className="text-light mb-0">
                      <strong>{selectedUser.razonSocial || 'No registrado'}</strong>
                    </p>
                  </div>
                </Col>
                <Col md={12}>
                  <div className="mb-3">
                    <label className="text-muted small">Domicilio</label>
                    <p className="text-light mb-0">
                      <strong>{selectedUser.domicilio || 'No registrado'}</strong>
                    </p>
                  </div>
                </Col>
              </Row>
            )}
          </Modal.Body>
          <Modal.Footer style={{ backgroundColor: 'var(--dark-bg)', borderColor: 'var(--border-color)' }}>
            <Button variant="outline-secondary" onClick={() => setShowInfoModal(false)} style={{ borderColor: 'var(--border-color)', color: 'var(--gray-text)' }}>
              Cerrar
            </Button>
          </Modal.Footer>
        </Modal>
        {/* MODAL DE BACKUP */}
        <Modal show={showBackupModal} onHide={() => setShowBackupModal(false)} centered size="md">
          <Modal.Header closeButton style={{ backgroundColor: 'var(--darker-bg)', borderColor: 'var(--border-color)' }}>
            <Modal.Title className="text-light">
              <i className="bi bi-cloud-arrow-down me-2"></i>
              Gestión de Backup
            </Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ backgroundColor: 'var(--dark-bg)' }}>
            <div className="text-center mb-4">
              <p className="text-muted">
                Selecciona una opción para gestionar los backups de la base de datos
              </p>
            </div>
            <div className="d-grid gap-3">
              <Card
                className="cursor-pointer hover-card"
                onClick={!isBackupLoading ? handleCreateBackup : undefined}
                style={{
                  backgroundColor: 'var(--darker-bg)',
                  borderColor: 'var(--border-color)',
                  cursor: isBackupLoading ? 'not-allowed' : 'pointer',
                  transition: 'all 0.3s ease',
                  opacity: isBackupLoading ? 0.6 : 1
                }}
                onMouseEnter={(e) => {
                  if (!isBackupLoading) {
                    e.currentTarget.style.borderColor = 'var(--success-color)'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (!isBackupLoading) {
                    e.currentTarget.style.borderColor = 'var(--border-color)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }
                }}
              >
                <Card.Body className="p-3">
                  <div className="d-flex align-items-center">
                    <i className="bi bi-download me-3" style={{ fontSize: '1.5rem', color: 'var(--success-color)' }}></i>
                    <div className="flex-grow-1">
                      <h6 className="text-light mb-1">
                        {isBackupLoading ? 'Creando Backup...' : 'Crear y Descargar Backup'}
                      </h6>
                      <p className="text-muted small mb-0">
                        Exportar todos los datos de la base de datos
                      </p>
                    </div>
                    {isBackupLoading && (
                      <div className="spinner-border spinner-border-sm text-success" role="status"></div>
                    )}
                  </div>
                </Card.Body>
              </Card>
              <Card
                className="cursor-pointer hover-card"
                onClick={() => {
                  setShowBackupModal(false)
                  setShowRestoreModal(true)
                }}
                style={{
                  backgroundColor: 'var(--darker-bg)',
                  borderColor: 'var(--border-color)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--warning-color)'
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-color)'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                <Card.Body className="p-3">
                  <div className="d-flex align-items-center">
                    <i className="bi bi-upload me-3" style={{ fontSize: '1.5rem', color: 'var(--warning-color)' }}></i>
                    <div>
                      <h6 className="text-light mb-1">Restaurar desde Backup</h6>
                      <p className="text-muted small mb-0">
                        Importar datos desde archivo de backup
                      </p>
                    </div>
                    <i className="bi bi-arrow-right text-warning ms-2"></i>
                  </div>
                </Card.Body>
              </Card>
            </div>
            <div className="mt-4 text-center">
              <small className="text-muted">
                <i className="bi bi-shield-check me-1"></i>
                Las contraseñas no se exportan/importan por seguridad
              </small>
            </div>
          </Modal.Body>
          <Modal.Footer style={{ backgroundColor: 'var(--dark-bg)', borderColor: 'var(--border-color)' }}>
            <Button variant="outline-secondary" onClick={() => setShowBackupModal(false)} style={{ borderColor: 'var(--border-color)', color: 'var(--gray-text)' }}>
              Cerrar
            </Button>
          </Modal.Footer>
        </Modal>

        {/* MODAL DE RESTORE */}
        <Modal show={showRestoreModal} onHide={() => setShowRestoreModal(false)} centered size="lg">
          <Modal.Header closeButton style={{ backgroundColor: 'var(--darker-bg)', borderColor: 'var(--border-color)' }}>
            <Modal.Title className="text-light">
              <i className="bi bi-upload me-2"></i>
              Restaurar Base de Datos
            </Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ backgroundColor: 'var(--dark-bg)' }}>
            <div className="alert alert-warning" style={{ backgroundColor: 'var(--warning-color)', borderColor: 'var(--warning-color)', color: '#000' }}>
              <i className="bi bi-exclamation-triangle me-2"></i>
              <strong>¡ATENCIÓN!</strong> Esta operación puede sobrescribir datos existentes.
              Asegúrate de tener un backup actual antes de proceder.
            </div>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label className="text-light">Seleccionar archivo de backup:</Form.Label>
                <Form.Control
                  type="file"
                  accept=".json"
                  onChange={handleFileUpload}
                  className="form-control-custom"
                  style={{
                    backgroundColor: 'var(--dark-bg)',
                    borderColor: 'var(--border-color)',
                    color: '#ffffff'
                  }}
                />
                <Form.Text className="text-muted">
                  Solo se aceptan archivos JSON de backup válidos
                </Form.Text>
              </Form.Group>
              {backupFile && (
                <div className="mb-3 p-3" style={{ backgroundColor: 'var(--darker-bg)', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
                  <h6 className="text-light mb-2">
                    <i className="bi bi-file-earmark-check me-2"></i>
                    Archivo seleccionado:
                  </h6>
                  <p className="text-muted mb-1">
                    <strong>Nombre:</strong> {backupFile.name}
                  </p>
                  <p className="text-muted mb-0">
                    <strong>Tamaño:</strong> {(backupFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              )}
              <Form.Group className="mb-3">
                <Form.Label className="text-light">Opciones de restauración:</Form.Label>
                <div className="mt-2">
                  <Form.Check
                    type="checkbox"
                    id="cleanDatabase"
                    label="Limpiar base de datos antes de restaurar"
                    checked={restoreOptions.cleanDatabase}
                    onChange={(e) => setRestoreOptions({
                      ...restoreOptions,
                      cleanDatabase: e.target.checked
                    })}
                    className="text-light mb-2"
                  />
                  <Form.Check
                    type="checkbox"
                    id="skipPasswords"
                    label="No restaurar contraseñas (recomendado por seguridad)"
                    checked={restoreOptions.skipPasswords}
                    onChange={(e) => setRestoreOptions({
                      ...restoreOptions,
                      skipPasswords: e.target.checked
                    })}
                    className="text-light"
                    disabled={true}
                  />
                </div>
                <Form.Text className="text-muted">
                  La opción de contraseñas está deshabilitada por seguridad. Los usuarios deberán restablecer sus contraseñas.
                </Form.Text>
              </Form.Group>
              {restoreOptions.cleanDatabase && (
                <div className="alert alert-danger" style={{ backgroundColor: 'rgba(220, 53, 69, 0.1)', borderColor: 'var(--danger-color)', color: 'var(--danger-color)' }}>
                  <i className="bi bi-exclamation-triangle me-2"></i>
                  <strong>¡PELIGRO!</strong> Se eliminarán TODOS los datos existentes antes de la restauración.
                </div>
              )}
            </Form>
            {isRestoreLoading && (
              <div className="text-center mt-3">
                <div className="spinner-border text-warning" role="status"></div>
                <p className="text-muted mt-2">Restaurando backup...</p>
              </div>
            )}
          </Modal.Body>
          <Modal.Footer style={{ backgroundColor: 'var(--dark-bg)', borderColor: 'var(--border-color)' }}>
            <Button
              variant="outline-secondary"
              onClick={() => {
                setShowRestoreModal(false)
                setBackupFile(null)
              }}
              disabled={isRestoreLoading}
              style={{ borderColor: 'var(--border-color)', color: 'var(--gray-text)' }}
            >
              Cancelar
            </Button>
            <Button variant="warning" onClick={handleRestoreBackup} disabled={!backupFile || isRestoreLoading}>
              {isRestoreLoading ? (
                <>
                  <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                  Restaurando...
                </>
              ) : (
                <>
                  <i className="bi bi-upload me-2"></i>
                  Restaurar Backup
                </>
              )}
            </Button>
          </Modal.Footer>
        </Modal>

        {/* MODAL DE TIPO DE EMAIL */}
        <Modal show={showEmailTypeModal} onHide={() => setShowEmailTypeModal(false)} centered size="md">
          <Modal.Header closeButton style={{ backgroundColor: 'var(--darker-bg)', borderColor: 'var(--border-color)' }}>
            <Modal.Title className="text-light">
              <i className="bi bi-envelope-plus me-2"></i>
              Seleccionar tipo de email
            </Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ backgroundColor: 'var(--dark-bg)' }}>
            <div className="text-center mb-3">
              <p className="text-light mb-1">
                <strong>{selectedUser?.storeTitle}</strong>
              </p>
              <p className="text-muted small">
                {selectedUser?.email}
              </p>
            </div>
            <div className="d-grid gap-3">
              {selectedUser && !selectedUser.isEmailVerified && (
                <Card
                  className="cursor-pointer hover-card"
                  onClick={() => handleEmailTypeSelection('verification')}
                  style={{
                    backgroundColor: 'var(--darker-bg)',
                    borderColor: 'var(--border-color)',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--warning-color)'
                    e.currentTarget.style.transform = 'translateY(-2px)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-color)'
                    e.currentTarget.style.transform = 'translateY(0)'
                  }}
                >
                  <Card.Body className="p-3">
                    <div className="d-flex align-items-center">
                      <i className="bi bi-envelope-exclamation me-3" style={{ fontSize: '1.5rem', color: 'var(--warning-color)' }}></i>
                      <div>
                        <h6 className="text-light mb-1">Reenviar verificación de email</h6>
                        <p className="text-muted small mb-0">
                          Enviar nuevo enlace de verificación
                        </p>
                      </div>
                    </div>
                  </Card.Body>
                </Card>
              )}
              <Card
                className="cursor-pointer hover-card"
                onClick={() => handleEmailTypeSelection('store_info')}
                style={{
                  backgroundColor: 'var(--darker-bg)',
                  borderColor: 'var(--border-color)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--primary-color)'
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-color)'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                <Card.Body className="p-3">
                  <div className="d-flex align-items-center">
                    <i className="bi bi-shop me-3" style={{ fontSize: '1.5rem', color: 'var(--primary-color)' }}></i>
                    <div>
                      <h6 className="text-light mb-1">Información sobre tu tienda</h6>
                      <p className="text-muted small mb-0">
                        Enlaces de acceso y datos de la tienda
                      </p>
                    </div>
                  </div>
                </Card.Body>
              </Card>
              <Card
                className="cursor-pointer hover-card"
                onClick={() => handleEmailTypeSelection('custom')}
                style={{
                  backgroundColor: 'var(--darker-bg)',
                  borderColor: 'var(--border-color)',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = 'var(--accent-color)'
                  e.currentTarget.style.transform = 'translateY(-2px)'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = 'var(--border-color)'
                  e.currentTarget.style.transform = 'translateY(0)'
                }}
              >
                <Card.Body className="p-3">
                  <div className="d-flex align-items-center">
                    <i className="bi bi-pencil-square me-3" style={{ fontSize: '1.5rem', color: 'var(--accent-color)' }}></i>
                    <div>
                      <h6 className="text-light mb-1">Enviar mensaje personalizado</h6>
                      <p className="text-muted small mb-0">
                        Escribir asunto y mensaje libremente
                      </p>
                    </div>
                  </div>
                </Card.Body>
              </Card>
            </div>
          </Modal.Body>
        </Modal>

        {/* MODAL DE ENVÍO DE EMAIL */}
        <Modal show={showEmailModal} onHide={() => {
          setShowEmailModal(false)
          setEmailAttachment(null)
        }} centered size="lg">
          <Modal.Header closeButton style={{ backgroundColor: 'var(--darker-bg)', borderColor: 'var(--border-color)' }}>
            <Modal.Title className="text-light">
              <i className="bi bi-envelope me-2"></i>
              Enviar Email a {selectedUser?.storeTitle}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body style={{ backgroundColor: 'var(--dark-bg)' }}>
            <Form>
              <Form.Group className="mb-3">
                <Form.Label className="text-light">Para:</Form.Label>
                <Form.Control
                  type="email"
                  value={selectedUser?.email || ''}
                  disabled
                  className="form-control-custom"
                  style={{
                    backgroundColor: 'var(--darker-bg)',
                    borderColor: 'var(--border-color)',
                    color: '#ffffff',
                    opacity: '1'
                  }}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="text-light">Asunto:</Form.Label>
                <Form.Control
                  type="text"
                  value={emailSubject}
                  onChange={(e) => setEmailSubject(e.target.value)}
                  className="form-control-custom"
                  disabled={emailType === 'verification'}
                  style={{
                    backgroundColor: emailType === 'verification' ? 'var(--darker-bg)' : 'var(--dark-bg)',
                    borderColor: 'var(--border-color)',
                    color: emailType === 'verification' ? '#cccccc' : '#ffffff',
                    opacity: '1'
                  }}
                />
              </Form.Group>
              <Form.Group className="mb-3">
                <Form.Label className="text-light">Mensaje:</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={6}
                  value={emailMessage}
                  onChange={(e) => setEmailMessage(e.target.value)}
                  className="form-control-custom"
                  disabled={emailType === 'verification'}
                  style={{
                    backgroundColor: emailType === 'verification' ? 'var(--darker-bg)' : 'var(--dark-bg)',
                    borderColor: 'var(--border-color)',
                    color: emailType === 'verification' ? '#cccccc' : '#ffffff',
                    opacity: '1',
                    resize: 'vertical'
                  }}
                />
                {emailType === 'verification' && (
                  <Form.Text className="text-muted">
                    <i className="bi bi-info-circle me-1"></i>
                    Para la verificación de email se usará un template HTML predefinido con botón cliceable.
                  </Form.Text>
                )}
              </Form.Group>

              {emailType === 'custom' && (
                <Form.Group className="mb-3">
                  <Form.Label className="text-light">
                    <i className="bi bi-paperclip me-2"></i>
                    Adjuntar archivo (opcional)
                  </Form.Label>

                  {!emailAttachment ? (
                    <div>
                      <Form.Control
                        type="file"
                        onChange={handleFileAttachment}
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                        disabled={isUploadingAttachment}
                        className="form-control-custom"
                        style={{
                          backgroundColor: 'var(--dark-bg)',
                          borderColor: 'var(--border-color)',
                          color: '#ffffff'
                        }}
                      />
                      <Form.Text className="text-muted">
                        Máximo 5MB. Formatos: PDF, JPG, PNG, DOC, DOCX
                      </Form.Text>
                      {isUploadingAttachment && (
                        <div className="mt-2 text-center">
                          <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
                          <span className="text-muted ms-2">Cargando archivo...</span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="p-3" style={{
                      backgroundColor: 'var(--darker-bg)',
                      borderRadius: '8px',
                      border: '1px solid var(--success-color)'
                    }}>
                      <div className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center">
                          <i className="bi bi-file-earmark-check me-2 text-success" style={{ fontSize: '1.5rem' }}></i>
                          <div>
                            <p className="text-light mb-0">
                              <strong>{emailAttachment.name}</strong>
                            </p>
                            <p className="text-muted small mb-0">
                              {(emailAttachment.size / 1024).toFixed(2)} KB
                            </p>
                          </div>
                        </div>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => setEmailAttachment(null)}
                          title="Quitar archivo"
                        >
                          <i className="bi bi-x-lg"></i>
                        </Button>
                      </div>
                    </div>
                  )}
                </Form.Group>
              )}
            </Form>
          </Modal.Body>
          <Modal.Footer style={{ backgroundColor: 'var(--dark-bg)', borderColor: 'var(--border-color)' }}>
            <Button
              variant="outline-secondary"
              onClick={() => {
                setShowEmailModal(false)
                setEmailAttachment(null)
              }}
              style={{ borderColor: 'var(--border-color)', color: 'var(--gray-text)' }}
              disabled={isEmailSending}
            >
              Cancelar
            </Button>
            <Button className="btn-primary-custom" onClick={handleSendEmailAction} disabled={isEmailSending}>
              {isEmailSending ? (
                <>
                  <div className="spinner-border spinner-border-sm me-2" role="status"></div>
                  Enviando...
                </>
              ) : (
                <>
                  <i className="bi bi-send me-2"></i>
                  Enviar Email{emailAttachment && ' con adjunto'}
                </>
              )}
            </Button>
          </Modal.Footer>
        </Modal>
      </Container>
    </Layout>
  )
}