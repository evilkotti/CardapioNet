@echo off
echo.
echo ========================================================
echo   CardapioNet WhatsApp Server Setup
echo ========================================================
echo.

:: Verificar se Node.js está instalado
node --version >nul 2>&1
if errorlevel 1 (
    echo ERRO: Node.js nao esta instalado!
    echo Baixe em: https://nodejs.org/
    pause
    exit /b 1
) else (
    echo OK - Node.js encontrado:
    node --version
)

echo.
echo Instalando dependencias...
npm install express @adiwajshing/baileys qrcode-terminal

if errorlevel 1 (
    echo.
    echo ERRO na instalacao!
    pause
    exit /b 1
) else (
    echo.
    echo OK - Instalacao concluida!
    echo.
    echo Pronto para iniciar! Execute o comando:
    echo    node whatsapp-server.js
    echo.
    echo Voce receberaum QR code para escanear com seu celular
    echo.
    pause
)
