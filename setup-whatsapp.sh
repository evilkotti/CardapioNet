#!/bin/bash

# Script para configurar e iniciar o servidor WhatsApp para CardapioNet

echo "╔════════════════════════════════════════════════════════════╗"
echo "║  CardapioNet WhatsApp Server Setup                         ║"
echo "╚════════════════════════════════════════════════════════════╝"
echo ""

# Verificar se Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js não está instalado!"
    echo "   Baixe em: https://nodejs.org/"
    exit 1
else
    echo "✅ Node.js encontrado:"
    node --version
fi

echo ""
echo "📦 Instalando dependências..."
npm install express @adiwajshing/baileys qrcode-terminal

if [ $? -eq 0 ]; then
    echo ""
    echo "✅ Instalação concluída!"
    echo ""
    echo "🚀 Para iniciar o servidor, execute:"
    echo "   node whatsapp-server.js"
    echo ""
    echo "📱 Você receberá um QR code para escanear com seu celular"
    echo ""
else
    echo "❌ Erro na instalação!"
    exit 1
fi
