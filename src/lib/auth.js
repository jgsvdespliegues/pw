import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import crypto from 'crypto'

export const hashPassword = async (password) => {
  return await bcrypt.hash(password, 12)
}

export const verifyPassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword)
}

export const generateToken = (payload) => {
  return jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '7d' })
}

export const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET)
  } catch (error) {
    return null
  }
}

export const generateVerificationToken = () => {
  return crypto.randomBytes(32).toString('hex')
}

export const createStoreUrl = (storeName) => {
  return storeName.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-')
}

export const checkEditingPermission = (user) => {
  if (!user.isEditingEnabled || !user.editingEnabledAt) {
    return { allowed: false, message: 'No tienes permisos de edición' }
  }

  const now = new Date()
  const enabledDate = new Date(user.editingEnabledAt)
  const expirationDate = new Date(enabledDate.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 días

  if (now > expirationDate) {
    return { allowed: false, message: 'Tu permiso de edición ha expirado' }
  }

  const daysRemaining = Math.ceil((expirationDate - now) / (24 * 60 * 60 * 1000))
  return { allowed: true, daysRemaining }
}