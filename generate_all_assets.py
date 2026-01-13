#!/usr/bin/env python3
"""
Script para generar todos los iconos y splash screens de Android e iOS
Requiere: pip install Pillow
"""

from PIL import Image
import os
import shutil

# Ruta de la imagen original
ICON_PATH = "icon.jpg"

# Configuración de Android
ANDROID_RES = "android/app/src/main/res"
ANDROID_SIZES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}

# Configuración de iOS
IOS_ASSETS = "ios/App/App/Assets.xcassets/AppIcon.appiconset"
IOS_SIZES = {
    "Icon-20": 20,
    "Icon-20@2x": 40,
    "Icon-20@3x": 60,
    "Icon-29": 29,
    "Icon-29@2x": 58,
    "Icon-29@3x": 87,
    "Icon-40": 40,
    "Icon-40@2x": 80,
    "Icon-40@3x": 120,
    "Icon-60@2x": 120,
    "Icon-60@3x": 180,
    "Icon-76": 76,
    "Icon-76@2x": 152,
    "Icon-83.5@2x": 167,
    "Icon-1024": 1024,
}

# Splash screens
SPLASH_ANDROID = {
    "drawable-ldpi": (320, 426),
    "drawable-mdpi": (320, 470),
    "drawable-hdpi": (480, 640),
    "drawable-xhdpi": (720, 960),
    "drawable-xxhdpi": (1080, 1440),
    "drawable-xxxhdpi": (1440, 1920),
}

SPLASH_IOS = {
    "Default": (750, 1334),
    "Default@2x": (1500, 2668),
}

def generate_icon(img, size, output_path):
    """Redimensiona y genera un icono"""
    # Redimensiona con aspect ratio
    img_resized = img.resize((size, size), Image.Resampling.LANCZOS)
    img_resized.save(output_path, "PNG", quality=95)
    print(f"✅ Generado: {output_path}")

def generate_splash(img, width, height, output_path):
    """Genera un splash screen"""
    # Crea una imagen con fondo y coloca el icono centrado
    splash = Image.new('RGB', (width, height), color=(15, 20, 25))  # Color de fondo oscuro
    
    # Redimensiona el icono para el splash
    icon_size = min(width, height) // 3
    icon = img.copy()
    icon.thumbnail((icon_size, icon_size), Image.Resampling.LANCZOS)
    
    # Calcula posición central
    x = (width - icon.width) // 2
    y = (height - icon.height) // 2
    
    # Pega el icono en el splash
    if icon.mode == 'RGBA':
        splash.paste(icon, (x, y), icon)
    else:
        splash.paste(icon, (x, y))
    
    splash.save(output_path, "PNG", quality=95)
    print(f"✅ Generado splash: {output_path}")

def main():
    # Verificar que la imagen exista
    if not os.path.exists(ICON_PATH):
        print(f"❌ Error: {ICON_PATH} no encontrado")
        return
    
    # Abrir la imagen
    try:
        img = Image.open(ICON_PATH)
        print(f"📱 Imagen cargada: {ICON_PATH}")
    except Exception as e:
        print(f"❌ Error al cargar la imagen: {e}")
        return
    
    # Generar iconos de Android
    print("\n🤖 Generando iconos de Android...")
    for folder, size in ANDROID_SIZES.items():
        folder_path = os.path.join(ANDROID_RES, folder)
        os.makedirs(folder_path, exist_ok=True)
        output = os.path.join(folder_path, "ic_launcher.png")
        generate_icon(img, size, output)
    
    # Generar splash screens de Android
    print("\n🤖 Generando splash screens de Android...")
    for folder, (w, h) in SPLASH_ANDROID.items():
        folder_path = os.path.join(ANDROID_RES, folder)
        os.makedirs(folder_path, exist_ok=True)
        output = os.path.join(folder_path, "splash.png")
        generate_splash(img, w, h, output)
    
    # Generar iconos de iOS
    print("\n🍎 Generando iconos de iOS...")
    ios_path = IOS_ASSETS
    os.makedirs(ios_path, exist_ok=True)
    
    for name, size in IOS_SIZES.items():
        output = os.path.join(ios_path, f"{name}.png")
        generate_icon(img, size, output)
    
    # Generar splash screens de iOS
    print("\n🍎 Generando splash screens de iOS...")
    ios_splash = "ios/App/App/Assets.xcassets/LaunchImage.launchimage"
    os.makedirs(ios_splash, exist_ok=True)
    
    for name, (w, h) in SPLASH_IOS.items():
        output = os.path.join(ios_splash, f"{name}.png")
        generate_splash(img, w, h, output)
    
    print("\n✨ ¡Todos los assets generados correctamente!")
    print("📦 Ahora ejecuta: npx cap sync")

if __name__ == "__main__":
    main()
