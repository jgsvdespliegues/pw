import prisma from '../../../lib/prisma'
import jwt from 'jsonwebtoken'

async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método no permitido' })
  }

  try {
    // ✅ Autenticación manual
    const token = req.headers.authorization?.replace('Bearer ', '')
    
    if (!token) {
      return res.status(401).json({ error: 'No autorizado' })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    const admin = await prisma.user.findUnique({
      where: { id: decoded.userId }
    })

    if (!admin) {
      return res.status(404).json({ error: 'Usuario no encontrado' })
    }

    if (!admin.isAdmin) {
      return res.status(403).json({ error: 'Acceso denegado. Solo administradores.' })
    }

    const { action, backupData, options } = req.body

    if (action === 'create') {
      // ✅ Crear backup
      console.log('📦 Creando backup completo...')

      const users = await prisma.user.findMany({
        include: {
          cards: true
        }
      })

      // Eliminar datos sensibles
      const sanitizedUsers = users.map(user => {
        const { password, verificationToken, ...userData } = user
        return userData
      })

      const backup = {
        version: '1.0',
        createdAt: new Date().toISOString(),
        users: sanitizedUsers,
        totalUsers: sanitizedUsers.length,
        totalCards: sanitizedUsers.reduce((acc, user) => acc + user.cards.length, 0)
      }

      console.log(`✅ Backup creado: ${backup.totalUsers} usuarios, ${backup.totalCards} cards`)

      // Devolver como JSON string para descarga
      return res.status(200).send(JSON.stringify(backup, null, 2))

    } else if (action === 'restore') {
      // ✅ Restaurar backup
      if (!backupData) {
        return res.status(400).json({ error: 'No se proporcionó archivo de backup' })
      }

      console.log('📥 Restaurando backup...')

      const { cleanDatabase, skipPasswords } = options || { cleanDatabase: false, skipPasswords: true }

      // Limpiar BD si se solicita
      if (cleanDatabase) {
        console.log('🗑️ Limpiando base de datos...')
        await prisma.card.deleteMany({})
        await prisma.user.deleteMany({
          where: {
            isAdmin: false
          }
        })
      }

      let restoredUsers = 0
      let restoredCards = 0

      // Restaurar usuarios
      for (const userData of backupData.users) {
        const { cards, id, createdAt, updatedAt, ...userFields } = userData

        try {
          // Verificar si el usuario ya existe
          const existingUser = await prisma.user.findUnique({
            where: { email: userFields.email }
          })

          if (existingUser) {
            // Actualizar usuario existente (sin tocar password si skipPasswords es true)
            await prisma.user.update({
              where: { email: userFields.email },
              data: {
                ...userFields,
                password: skipPasswords ? existingUser.password : (userFields.password || existingUser.password)
              }
            })

            // Si el usuario existe, restaurar sus cards
            if (cards && cards.length > 0) {
              for (const card of cards) {
                const { id: cardId, createdAt: cardCreatedAt, updatedAt: cardUpdatedAt, userId, ...cardFields } = card
                
                // Verificar si la card ya existe
                const existingCard = await prisma.card.findFirst({
                  where: {
                    userId: existingUser.id,
                    title: cardFields.title
                  }
                })

                if (existingCard) {
                  // Actualizar card existente
                  await prisma.card.update({
                    where: { id: existingCard.id },
                    data: cardFields
                  })
                } else {
                  // Crear nueva card
                  await prisma.card.create({
                    data: {
                      ...cardFields,
                      userId: existingUser.id
                    }
                  })
                  restoredCards++
                }
              }
            }

          } else {
            // Crear nuevo usuario
            const createdUser = await prisma.user.create({
              data: {
                ...userFields,
                password: skipPasswords ? 'CHANGE_PASSWORD_REQUIRED' : (userFields.password || 'CHANGE_PASSWORD_REQUIRED')
              }
            })

            // Restaurar cards del nuevo usuario
            if (cards && cards.length > 0) {
              for (const card of cards) {
                const { id: cardId, createdAt: cardCreatedAt, updatedAt: cardUpdatedAt, userId, ...cardFields } = card
                
                await prisma.card.create({
                  data: {
                    ...cardFields,
                    userId: createdUser.id
                  }
                })
                restoredCards++
              }
            }
          }

          restoredUsers++
        } catch (error) {
          console.error(`❌ Error restaurando usuario ${userFields.email}:`, error)
        }
      }

      console.log(`✅ Backup restaurado: ${restoredUsers} usuarios, ${restoredCards} cards`)

      return res.status(200).json({
        message: 'Backup restaurado exitosamente',
        restored: {
          users: restoredUsers,
          cards: restoredCards
        }
      })

    } else {
      return res.status(400).json({ error: 'Acción no válida' })
    }

  } catch (error) {
    console.error('❌ Error en backup:', error)
    return res.status(500).json({
      error: 'Error procesando backup',
      details: error.message
    })
  }
}

export default handler

// Configuración para archivos grandes
export const config = {
  api: {
    bodyParser: {
      sizeLimit: '10mb'
    },
    responseLimit: '10mb'
  }
}