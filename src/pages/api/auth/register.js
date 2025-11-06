import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { sendVerificationEmail } from '../../../lib/email'

const prisma = new PrismaClient()

// ✅ FUNCIÓN MEJORADA: Convierte nombre a URL (minúsculas, ñ→n, espacios→guiones)
function createStoreUrl(storeName) {
  return storeName
    .toLowerCase()
    .trim()
    .normalize('NFD') // Descomponer caracteres acentuados
    .replace(/[\u0300-\u036f]/g, '') // Quitar tildes
    .replace(/ñ/g, 'n') // ñ → n
    .replace(/[^a-z0-9\s-]/g, '') // Quitar caracteres especiales excepto espacios y guiones
    .replace(/\s+/g, '-') // Espacios → guiones
    .replace(/-+/g, '-') // Múltiples guiones → uno solo
    .replace(/^-|-$/g, '') // Quitar guiones al inicio/final
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    const { 
      email, 
      password, 
      storeName, 
      planType,
      nombre,
      apellido,
      telefono,
      dniCuit,
      condicionIva,
      razonSocial,
      domicilio
    } = req.body

    // Validaciones básicas
    if (!email || !password || !storeName) {
      return res.status(405).json({ error: 'Todos los campos son obligatorios' })
    }

    // Validar campos de facturación
    if (!nombre || !apellido || !telefono || !dniCuit) {
      return res.status(400).json({ error: 'Todos los datos de facturación son obligatorios' })
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'La contraseña debe tener al menos 6 caracteres' })
    }

    const cleanEmail = email.toLowerCase().trim()
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(cleanEmail)) {
      return res.status(400).json({ error: 'Formato de email inválido' })
    }

    const existingUser = await prisma.user.findUnique({
      where: { email: cleanEmail },
    })

    if (existingUser) {
      return res.status(400).json({ error: 'Este email ya está registrado' })
    }

    // ✅ Convertir nombre de tienda a URL
    const storeUrl = createStoreUrl(storeName)
    
    if (!storeUrl || storeUrl.length < 3) {
      return res.status(400).json({ error: 'El nombre de tienda debe tener al menos 3 caracteres válidos' })
    }

    const existingStore = await prisma.user.findUnique({
      where: { storeName: storeUrl },
    })

    if (existingStore) {
      return res.status(400).json({ error: 'Este nombre de tienda ya está en uso' })
    }

    const saltRounds = 12
    const hashedPassword = await bcrypt.hash(password, saltRounds)
    const verificationToken = crypto.randomBytes(32).toString('hex')

    const selectedPlan = planType || 'free'
    const planDays = selectedPlan === 'free' ? 7 : 30

    console.log(`📝 Creando usuario ${selectedPlan.toUpperCase()}:`, {
      email: cleanEmail,
      storeName: storeUrl, // URL convertida
      storeTitle: storeName.trim(), // Nombre original
      planType: selectedPlan,
      planDays,
    })

    // ✅ Crear usuario con nombre original y URL convertida
    const user = await prisma.user.create({
      data: {
        email: cleanEmail,
        password: hashedPassword,
        storeName: storeUrl, // ✅ URL (minúsculas, sin espacios, ñ→n)
        storeTitle: storeName.trim(), // ✅ Nombre original (con mayúsculas y espacios)
        verificationToken: verificationToken,
        isEmailVerified: false,
        isEditingEnabled: false,
        planType: selectedPlan,
        planStartDate: null,
        planEndDate: null,
        isBlocked: false,
        // Datos de facturación
        nombre: nombre.trim(),
        apellido: apellido.trim(),
        telefono: telefono.trim(),
        dniCuit: dniCuit.trim(),
        condicionIva: condicionIva || 'Consumidor Final',
        razonSocial: razonSocial ? razonSocial.trim() : 'CF',
        domicilio: domicilio ? domicilio.trim() : 'N/A',
      },
    })

    console.log(`✅ Usuario creado:`, {
      email: user.email,
      storeName: user.storeName, // URL
      storeTitle: user.storeTitle, // Nombre original
      plan: user.planType
    })

    try {
      const verificationUrl = `${process.env.NEXT_PUBLIC_APP_URL}/verify-email?token=${verificationToken}`
      await sendVerificationEmail(cleanEmail, storeName.trim(), verificationUrl)
    } catch (emailError) {
      console.error('Error sending verification email:', emailError)
    }

    res.status(201).json({
      message: `Usuario registrado exitosamente con plan ${selectedPlan.toUpperCase()}. Se ha enviado un email de verificación a ${cleanEmail}.`,
      storeUrl: `${process.env.NEXT_PUBLIC_APP_URL}/${storeUrl}`,
      storeTitle: storeName.trim(),
      planType: selectedPlan,
      planDays: planDays
    })

  } catch (error) {
    console.error('Register error:', error)
    
    if (error.code === 'P2002') {
      const field = error.meta?.target?.includes('email') ? 'email' : 'nombre de tienda'
      return res.status(400).json({ error: `Este ${field} ya está en uso` })
    }

    res.status(500).json({ error: 'Error interno del servidor' })
  } finally {
    await prisma.$disconnect()
  }
}