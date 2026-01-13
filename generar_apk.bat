@echo off
cd /d C:\proyectos\quede-postre

echo.
echo ========================================
echo 📱 Generando APK para Android
echo ========================================
echo.

echo 1️⃣ Compilando Angular...
call npm run build

echo.
echo 2️⃣ Sincronizando con Capacitor...
call npx cap sync android

echo.
echo 3️⃣ Compilando APK...
call npx cap build android

echo.
echo ✨ ¡APK generado correctamente!
echo 📦 Ubicación: android\app\build\outputs\apk\debug\app-debug.apk
echo.
pause
