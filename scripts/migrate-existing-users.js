const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function migrateExistingUsers() {
  try {
    console.log('🔄 Iniciando migración de usuarios existentes...\n');

    // Obtener todos los usuarios
    const allUsers = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        storeName: true,
        createdAt: true,
        planType: true,
        dniCuit: true,
        nombre: true
      }
    });

    console.log(`📊 Total de usuarios encontrados: ${allUsers.length}\n`);

    // Filtrar usuarios que necesitan actualización
    const usersToUpdate = allUsers.filter(user => 
      !user.planType || 
      !user.dniCuit || 
      !user.nombre
    );

    console.log(`🔧 Usuarios que necesitan actualización: ${usersToUpdate.length}\n`);

    if (usersToUpdate.length === 0) {
      console.log('✅ Todos los usuarios ya están actualizados!');
      return;
    }

    let updatedCount = 0;
    let errorCount = 0;

    for (const user of usersToUpdate) {
      try {
        // Calcular fechas de plan
        const startDate = user.createdAt || new Date();
        const endDate = new Date(startDate);
        endDate.setDate(endDate.getDate() + 30);

        // Generar DNI temporal único
        const tempDniCuit = `TEMP${user.id.slice(0, 12)}`;

        await prisma.user.update({
          where: { id: user.id },
          data: {
            // Datos de facturación con valores temporales
            nombre: user.nombre || 'Actualizar',
            apellido: 'Datos',
            telefono: '0000000000',
            dniCuit: user.dniCuit || tempDniCuit,
            
            // Configuración de plan (usuarios existentes -> Full)
            planType: user.planType || 'full',
            planStartDate: startDate,
            planEndDate: endDate,
            daysRemaining: 30,
            isBlocked: false
          }
        });

        updatedCount++;
        console.log(`✓ Usuario actualizado: ${user.email} (${user.storeName})`);

      } catch (error) {
        errorCount++;
        console.error(`✗ Error al actualizar ${user.email}:`, error.message);
      }
    }

    console.log('\n📈 Resumen de migración:');
    console.log(`   ✅ Actualizados correctamente: ${updatedCount}`);
    console.log(`   ❌ Errores: ${errorCount}`);
    console.log(`   📊 Total procesados: ${usersToUpdate.length}`);

    if (errorCount === 0) {
      console.log('\n🎉 ¡Migración completada exitosamente!');
    } else {
      console.log('\n⚠️  Migración completada con algunos errores');
    }

  } catch (error) {
    console.error('\n❌ Error fatal en la migración:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Si se ejecuta directamente
if (require.main === module) {
  migrateExistingUsers()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Error:', error);
      process.exit(1);
    });
}

module.exports = { migrateExistingUsers };