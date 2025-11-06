const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function verifyMigration() {
  try {
    console.log('🔍 Verificando migración...\n');

    // Obtener todos los usuarios
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        storeName: true,
        nombre: true,
        apellido: true,
        telefono: true,
        dniCuit: true,
        planType: true,
        planStartDate: true,
        planEndDate: true,
        daysRemaining: true,
        isBlocked: true
      }
    });

    console.log(`📊 Total de usuarios: ${users.length}\n`);

    // Verificar campos críticos
    let missingNombre = 0;
    let missingApellido = 0;
    let missingTelefono = 0;
    let missingDniCuit = 0;
    let missingPlanType = 0;
    let missingPlanEndDate = 0;

    const usersWithIssues = [];

    for (const user of users) {
      const issues = [];

      if (!user.nombre) {
        missingNombre++;
        issues.push('nombre');
      }
      if (!user.apellido) {
        missingApellido++;
        issues.push('apellido');
      }
      if (!user.telefono) {
        missingTelefono++;
        issues.push('telefono');
      }
      if (!user.dniCuit) {
        missingDniCuit++;
        issues.push('dniCuit');
      }
      if (!user.planType) {
        missingPlanType++;
        issues.push('planType');
      }
      if (!user.planEndDate) {
        missingPlanEndDate++;
        issues.push('planEndDate');
      }

      if (issues.length > 0) {
        usersWithIssues.push({
          email: user.email,
          storeName: user.storeName,
          issues: issues.join(', ')
        });
      }
    }

    console.log('📋 Resultados de verificación:\n');
    console.log(`   Usuarios sin nombre: ${missingNombre}`);
    console.log(`   Usuarios sin apellido: ${missingApellido}`);
    console.log(`   Usuarios sin teléfono: ${missingTelefono}`);
    console.log(`   Usuarios sin DNI/CUIT: ${missingDniCuit}`);
    console.log(`   Usuarios sin tipo de plan: ${missingPlanType}`);
    console.log(`   Usuarios sin fecha de fin: ${missingPlanEndDate}`);

    if (usersWithIssues.length > 0) {
      console.log('\n⚠️  Usuarios con campos faltantes:');
      usersWithIssues.forEach(user => {
        console.log(`   - ${user.email} (${user.storeName}): ${user.issues}`);
      });
      console.log('\n❌ Migración incompleta. Revisa los usuarios listados arriba.');
    } else {
      console.log('\n✅ ¡Todos los usuarios tienen los campos requeridos!');
    }

    // Verificar duplicados en dniCuit
    const dniCuits = users.map(u => u.dniCuit).filter(Boolean);
    const duplicates = dniCuits.filter((item, index) => dniCuits.indexOf(item) !== index);
    
    if (duplicates.length > 0) {
      console.log('\n⚠️  DNI/CUIT duplicados encontrados:');
      duplicates.forEach(dni => console.log(`   - ${dni}`));
      console.log('\n⚠️  NO agregues el constraint @unique hasta resolver los duplicados');
    } else {
      console.log('\n✅ No hay DNI/CUIT duplicados');
      console.log('   ✓ Es seguro agregar el constraint @unique a dniCuit');
    }

  } catch (error) {
    console.error('\n❌ Error en verificación:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Si se ejecuta directamente
if (require.main === module) {
  verifyMigration()
    .then(() => {
      process.exit(0);
    })
    .catch((error) => {
      console.error('Error:', error);
      process.exit(1);
    });
}

module.exports = { verifyMigration };