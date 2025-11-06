const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient()

/**
 * ==========================================
 * SCRIPT: Migración User → Account + Store
 * ==========================================
 *
 * Este script migra todos los usuarios existentes (modelo User)
 * a la nueva estructura de Account + Store.
 *
 * Proceso:
 * 1. Lee todos los users existentes
 * 2. Crea un Account por cada user
 * 3. Crea un Store asociado con isPrimary=true
 * 4. Actualiza todas las Cards para apuntar al Store
 * 5. Actualiza todos los StoreConfigs para apuntar al Store
 * 6. Mantiene todos los datos intactos
 *
 * IMPORTANTE: Este script es idempotente. Se puede ejecutar múltiples veces sin causar problemas.
 */

async function migrateToMultiStore() {
  console.log('\n========================================')
  console.log('  MIGRACIÓN: USER → ACCOUNT + STORE')
  console.log('========================================\n')

  try {
    // Verificar si ya hay accounts (migración previa)
    const existingAccountsCount = await prisma.account.count()
    if (existingAccountsCount > 0) {
      console.log(`⚠️  Ya existen ${existingAccountsCount} accounts en la base de datos.`)
      console.log('   Iniciando migración incremental...\n')
    }

    // Obtener todos los usuarios (sin includes porque ya no tiene relaciones en schema)
    const users = await prisma.user.findMany()

    console.log(`📊 Total de usuarios a migrar: ${users.length}\n`)

    if (users.length === 0) {
      console.log('✅ No hay usuarios para migrar.')
      return
    }

    let migratedCount = 0
    let skippedCount = 0
    let errorCount = 0

    for (const user of users) {
      try {
        // Verificar si ya existe un Account con este email
        const existingAccount = await prisma.account.findUnique({
          where: { email: user.email }
        })

        let account

        if (existingAccount) {
          console.log(`⏭️  Saltando ${user.email} - Ya existe Account`)
          account = existingAccount
          skippedCount++
        } else {
          // Crear Account
          account = await prisma.account.create({
            data: {
              id: user.id, // Mantener mismo ID para compatibilidad
              email: user.email,
              password: user.password,
              nombre: user.nombre,
              apellido: user.apellido,
              telefono: user.telefono,
              domicilio: user.domicilio,
              dniCuit: user.dniCuit,
              razonSocial: user.razonSocial,
              condicionIva: user.condicionIva,
              isEmailVerified: user.isEmailVerified,
              isBlocked: user.isBlocked,
              isAdmin: user.isAdmin,
              verificationToken: user.verificationToken,
              resetToken: user.resetToken,
              resetTokenExpiry: user.resetTokenExpiry,
              createdAt: user.createdAt,
              updatedAt: user.updatedAt
            }
          })
          console.log(`✅ Account creado: ${account.email}`)
        }

        // Verificar si ya existe un Store con este storeName
        const existingStore = await prisma.store.findUnique({
          where: { storeName: user.storeName }
        })

        let store

        if (existingStore) {
          console.log(`   ⏭️  Store ya existe: @${user.storeName}`)
          store = existingStore
        } else {
          // Crear Store asociado
          store = await prisma.store.create({
            data: {
              accountId: account.id,
              storeName: user.storeName,
              storeTitle: user.storeTitle,
              storeDescription: user.storeDescription,
              storeCategory: user.storeCategory || 'general',
              headerImage: user.headerImage,
              planType: user.planType,
              planStartDate: user.planStartDate,
              planEndDate: user.planEndDate,
              daysRemaining: user.daysRemaining,
              isEditingEnabled: user.isEditingEnabled,
              editingEnabledAt: user.editingEnabledAt,
              editingExpiresAt: user.editingExpiresAt,
              instagramUrl: user.instagramUrl,
              facebookUrl: user.facebookUrl,
              whatsappNumber: user.whatsappNumber,
              websiteUrl: user.websiteUrl,
              upgradeRequestPending: user.upgradeRequestPending,
              isPrimary: true, // Marcar como tienda primaria
              createdAt: user.createdAt,
              updatedAt: user.updatedAt
            }
          })
          console.log(`   ✅ Store creado: @${store.storeName}`)
        }

        // Obtener cards del usuario
        const userCards = await prisma.card.findMany({
          where: { userId: user.id }
        })

        // Actualizar Cards: cambiar userId → storeId
        if (userCards && userCards.length > 0) {
          // Verificar si las cards ya tienen storeId
          const cardsToUpdate = userCards.filter(card => !card.storeId)

          if (cardsToUpdate.length > 0) {
            await prisma.card.updateMany({
              where: {
                userId: user.id,
                storeId: null
              },
              data: {
                storeId: store.id
              }
            })
            console.log(`   ✅ ${cardsToUpdate.length} cards migradas`)
          } else {
            console.log(`   ⏭️  Cards ya migradas (${userCards.length})`)
          }
        }

        // Obtener storeConfig del usuario
        const userStoreConfig = await prisma.storeConfig.findUnique({
          where: { userId: user.id }
        })

        // Actualizar StoreConfig: cambiar userId → storeId
        if (userStoreConfig) {
          // Verificar si ya tiene storeId
          if (!userStoreConfig.storeId) {
            await prisma.storeConfig.update({
              where: { userId: user.id },
              data: { storeId: store.id }
            })
            console.log(`   ✅ StoreConfig migrado`)
          } else {
            console.log(`   ⏭️  StoreConfig ya migrado`)
          }
        }

        if (!existingAccount) {
          migratedCount++
        }

        console.log(`   ${migratedCount + skippedCount}/${users.length} completado\n`)

      } catch (error) {
        console.error(`❌ Error migrando usuario ${user.email}:`, error.message)
        errorCount++
      }
    }

    // Resumen final
    console.log('========================================')
    console.log('  RESUMEN DE MIGRACIÓN')
    console.log('========================================')
    console.log(`✅ Migrados correctamente: ${migratedCount}`)
    console.log(`⏭️  Saltados (ya existían): ${skippedCount}`)
    console.log(`❌ Errores: ${errorCount}`)
    console.log(`📊 Total procesados: ${users.length}`)

    // Verificar estadísticas post-migración
    const accountsCount = await prisma.account.count()
    const storesCount = await prisma.store.count()
    const cardsWithStoreId = await prisma.card.count({
      where: { storeId: { not: null } }
    })
    const storeConfigsWithStoreId = await prisma.storeConfig.count({
      where: { storeId: { not: null } }
    })

    console.log('\n📊 ESTADO POST-MIGRACIÓN:')
    console.log(`   Accounts: ${accountsCount}`)
    console.log(`   Stores: ${storesCount}`)
    console.log(`   Cards migradas: ${cardsWithStoreId}`)
    console.log(`   StoreConfigs migrados: ${storeConfigsWithStoreId}`)

    console.log('\n✅ ¡Migración completada exitosamente!')
    console.log('========================================\n')

  } catch (error) {
    console.error('\n❌ Error fatal durante la migración:', error)
    throw error
  } finally {
    await prisma.$disconnect()
  }
}

// Ejecutar migración
migrateToMultiStore()
  .then(() => {
    console.log('✅ Script finalizado correctamente')
    process.exit(0)
  })
  .catch((error) => {
    console.error('❌ Script terminado con errores:', error)
    process.exit(1)
  })
