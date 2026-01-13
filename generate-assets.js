const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

// Definir los tamaños necesarios para Android e iOS
const androidSizes = [
  { size: 192, name: 'mipmap-xxxhdpi' },
  { size: 144, name: 'mipmap-xxhdpi' },
  { size: 96, name: 'mipmap-xhdpi' },
  { size: 72, name: 'mipmap-hdpi' },
  { size: 48, name: 'mipmap-mdpi' },
];

const iosSizes = [
  { size: 180, name: 'icon-180x180' },
  { size: 167, name: 'icon-167x167' },
  { size: 152, name: 'icon-152x152' },
  { size: 120, name: 'icon-120x120' },
  { size: 87, name: 'icon-87x87' },
];

async function generateAssets() {
  const iconPath = path.join(__dirname, 'icon.jpg');
  
  if (!fs.existsSync(iconPath)) {
    console.error('❌ icon.jpg no encontrado en la raíz del proyecto');
    return;
  }

  console.log('📱 Generando iconos para Android...');
  
  // Crear directorio de iconos si no existe
  for (const { size, name } of androidSizes) {
    const dir = path.join(__dirname, 'android', 'app', 'src', 'main', 'res', name);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    
    await sharp(iconPath)
      .resize(size, size, { fit: 'cover' })
      .toFile(path.join(dir, 'ic_launcher.png'));
    console.log(`✅ Generado: ${name}/ic_launcher.png`);
  }

  console.log('\n🍎 Generando iconos para iOS...');
  
  // Crear directorio de iconos de iOS
  const iosDir = path.join(__dirname, 'ios', 'App', 'App', 'Assets.xcassets', 'AppIcon.appiconset');
  if (!fs.existsSync(iosDir)) {
    fs.mkdirSync(iosDir, { recursive: true });
  }
  
  for (const { size, name } of iosSizes) {
    await sharp(iconPath)
      .resize(size, size, { fit: 'cover' })
      .toFile(path.join(iosDir, `${name}@2x.png`));
    console.log(`✅ Generado: ${name}@2x.png`);
  }

  console.log('\n✨ ¡Iconos generados correctamente!');
}

generateAssets().catch(err => {
  console.error('❌ Error:', err.message);
});
