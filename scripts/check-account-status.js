import prisma from '../src/lib/prisma.js'

async function checkAccountStatus() {
  try {
    console.log('🔍 Verificando estado de las cuentas...\n')

    // Buscar la cuenta por email (deberías usar el email real)
    const email = 'petitmalbec@gmail.com' // Email correcto (sin la "i")

    console.log(`📧 Buscando cuenta con email: ${email}`)

    // Buscar en Account
    const account = await prisma.account.findUnique({
      where: { email },
      include: {
        stores: true
      }
    })

    if (account) {
      console.log('\n✅ ACCOUNT ENCONTRADO:')
      console.log('  - ID:', account.id)
      console.log('  - Email:', account.email)
      console.log('  - Password hash:', account.password ? account.password.substring(0, 20) + '...' : 'NO PASSWORD')
      console.log('  - isEmailVerified:', account.isEmailVerified)
      console.log('  - isBlocked:', account.isBlocked)
      console.log('  - Stores:', account.stores.length)

      if (account.stores.length > 0) {
        account.stores.forEach(store => {
          console.log(`\n    🏪 Store: ${store.storeName}`)
          console.log(`       - ID: ${store.id}`)
          console.log(`       - Title: ${store.storeTitle}`)
          console.log(`       - Plan: ${store.planType}`)
          console.log(`       - Editing enabled: ${store.isEditingEnabled}`)
        })
      }
    } else {
      console.log('\n❌ No se encontró Account con ese email')
    }

    // Buscar en User (legacy)
    const user = await prisma.user.findUnique({
      where: { email }
    })

    if (user) {
      console.log('\n⚠️  USER LEGACY ENCONTRADO:')
      console.log('  - ID:', user.id)
      console.log('  - Email:', user.email)
      console.log('  - StoreName:', user.storeName)
      console.log('  - Password hash:', user.password ? user.password.substring(0, 20) + '...' : 'NO PASSWORD')
    } else {
      console.log('\n✅ No hay User legacy con ese email')
    }

    // Buscar store específica
    const store = await prisma.store.findUnique({
      where: { storeName: 'mis-plantitas' },
      include: {
        account: {
          select: {
            email: true,
            password: true,
            isEmailVerified: true
          }
        }
      }
    })

    if (store) {
      console.log('\n🏪 STORE "mis-plantitas" ENCONTRADA:')
      console.log('  - Store ID:', store.id)
      console.log('  - Store Name:', store.storeName)
      console.log('  - Account email:', store.account?.email)
      console.log('  - Account password:', store.account?.password ? 'EXISTS' : 'MISSING')
      console.log('  - Account verified:', store.account?.isEmailVerified)
    } else {
      console.log('\n❌ Store "mis-plantitas" no encontrada')
    }

  } catch (error) {
    console.error('❌ Error:', error)
  } finally {
    await prisma.$disconnect()
  }
}

checkAccountStatus()
