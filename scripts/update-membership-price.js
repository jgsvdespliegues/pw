const fs = require('fs');
const path = require('path');
const readline = require('readline');

// Rutas de los archivos a actualizar
const REGISTER_FILE = path.join(__dirname, '../src/pages/register.js');
const UPGRADE_FILE = path.join(__dirname, '../src/pages/upgrade.js');

// Precio actual hardcodeado
const CURRENT_PRICE = 15000;

// Crear interfaz para input del usuario
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Función para hacer preguntas
function question(query) {
  return new Promise(resolve => rl.question(query, resolve));
}

// Función para formatear número con separador de miles
function formatPrice(price) {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

// Función principal
async function updateMembershipPrice() {
  console.log('\n========================================');
  console.log('  ACTUALIZAR PRECIO DE MEMBRESÍA FULL');
  console.log('========================================\n');

  // Leer archivos para obtener el precio actual
  let currentPriceInRegister = CURRENT_PRICE;
  let currentPriceInUpgrade = CURRENT_PRICE;

  try {
    // Leer register.js
    const registerContent = fs.readFileSync(REGISTER_FILE, 'utf8');
    const registerMatch = registerContent.match(/const \[priceFullPlan, setPriceFullPlan\] = useState\((\d+)\)/);
    if (registerMatch) {
      currentPriceInRegister = parseInt(registerMatch[1]);
    }

    // Leer upgrade.js
    const upgradeContent = fs.readFileSync(UPGRADE_FILE, 'utf8');
    const upgradeMatch = upgradeContent.match(/<span style={{ color: 'var\(--primary-color\)' }}>\$(\d+\.?\d*)<\/span>/);
    if (upgradeMatch) {
      currentPriceInUpgrade = parseInt(upgradeMatch[1].replace('.', ''));
    }

    console.log(`📋 Precio actual en register.js: $${formatPrice(currentPriceInRegister)}`);
    console.log(`📋 Precio actual en upgrade.js: $${formatPrice(currentPriceInUpgrade)}\n`);

  } catch (error) {
    console.error('❌ Error al leer los archivos:', error.message);
    rl.close();
    return;
  }

  // Solicitar el nuevo precio
  const newPriceInput = await question('💰 Por favor, coloca el nuevo importe (solo números, sin puntos ni símbolos): ');

  // Validar que sea un número válido
  const newPrice = parseInt(newPriceInput.trim());

  if (isNaN(newPrice) || newPrice <= 0) {
    console.log('\n❌ Error: El importe ingresado no es válido. Debe ser un número mayor a 0.');
    rl.close();
    return;
  }

  // Mostrar el nuevo importe y pedir confirmación
  console.log(`\n✅ El importe se actualizará a: $${formatPrice(newPrice)}`);
  const confirmation = await question('\n¿Desea confirmar? (Si/No): ');

  const confirmNormalized = confirmation.trim().toLowerCase();

  if (confirmNormalized === 'si' || confirmNormalized === 'sí' || confirmNormalized === 's') {
    try {
      // Actualizar register.js
      let registerContent = fs.readFileSync(REGISTER_FILE, 'utf8');
      registerContent = registerContent.replace(
        /const \[priceFullPlan, setPriceFullPlan\] = useState\(\d+\)/,
        `const [priceFullPlan, setPriceFullPlan] = useState(${newPrice})`
      );
      fs.writeFileSync(REGISTER_FILE, registerContent, 'utf8');
      console.log(`✅ Archivo register.js actualizado correctamente`);

      // Actualizar upgrade.js
      let upgradeContent = fs.readFileSync(UPGRADE_FILE, 'utf8');
      upgradeContent = upgradeContent.replace(
        /<span style={{ color: 'var\(--primary-color\)' }}>\$\d+\.?\d*<\/span>/,
        `<span style={{ color: 'var(--primary-color)' }}>$${formatPrice(newPrice)}</span>`
      );
      fs.writeFileSync(UPGRADE_FILE, upgradeContent, 'utf8');
      console.log(`✅ Archivo upgrade.js actualizado correctamente`);

      console.log(`\n🎉 ¡El importe se ha actualizado exitosamente a $${formatPrice(newPrice)}!`);
      console.log('\n📝 Archivos actualizados:');
      console.log(`   - ${REGISTER_FILE}`);
      console.log(`   - ${UPGRADE_FILE}`);

    } catch (error) {
      console.error('\n❌ Error al actualizar los archivos:', error.message);
    }
  } else {
    console.log('\n❌ El importe no se ha modificado. Operación cancelada.');
  }

  console.log('\n========================================\n');
  rl.close();
}

// Ejecutar el script
updateMembershipPrice();
