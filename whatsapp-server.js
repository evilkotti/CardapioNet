/**
 * WhatsApp Webhook Server - CardapioNet
 * 
 * Servidor simples para enviar mensagens via WhatsApp usando Baileys
 * 
 * Instalação:
 * npm install express @adiwajshing/baileys qrcode-terminal
 * 
 * Execução:
 * node whatsapp-server.js
 */

const express = require('express');
const makeWASocket = require('@adiwajshing/baileys').default;
const { DisconnectReason, useSingleFileAuthState } = require('@adiwajshing/baileys');
const QRCode = require('qrcode-terminal');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const PORT = 3000;
const AUTH_DIR = path.join(__dirname, 'auth_info');
let sock = null;
let isConnected = false;

// Criar diretório de autenticação se não existir
if (!fs.existsSync(AUTH_DIR)) {
    fs.mkdirSync(AUTH_DIR, { recursive: true });
}

// Inicializar conexão WhatsApp
async function connectWhatsApp() {
    console.log('🔌 Conectando ao WhatsApp...');
    
    const { state, saveCreds } = useSingleFileAuthState(
        path.join(AUTH_DIR, 'creds.json')
    );
    
    sock = makeWASocket({
        auth: state,
        printQRInTerminal: true,
        browser: ['CardapioNet', 'Chrome', '1.0.0']
    });

    sock.ev.on('creds.update', saveCreds);
    
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect, qr } = update;
        
        if (qr) {
            console.log('\n📱 QR Code gerado - Escaneie com seu celular em 30 segundos:\n');
            QRCode.generate(qr, { small: true });
        }
        
        if (connection === 'close') {
            isConnected = false;
            const shouldReconnect = (lastDisconnect?.error)?.output?.statusCode !== DisconnectReason.loggedOut;
            console.log('❌ Conexão fechada. Reconectando...', shouldReconnect);
            if (shouldReconnect) {
                setTimeout(() => connectWhatsApp(), 3000);
            }
        } else if (connection === 'open') {
            isConnected = true;
            console.log('✅ WhatsApp conectado com sucesso!');
        }
    });

    sock.ev.on('messages.upsert', (m) => {
        console.log(JSON.stringify(m, undefined, 2));
    });
}

// Endpoint para receber mensagens do Laravel
app.post('/api/send-message', async (req, res) => {
    try {
        const { phone, message, type } = req.body;

        // Validar dados
        if (!phone || !message) {
            return res.status(400).json({ 
                success: false,
                error: 'Telefone e mensagem são obrigatórios' 
            });
        }

        // Verificar se WhatsApp está conectado
        if (!sock || !isConnected) {
            return res.status(503).json({ 
                success: false,
                error: 'WhatsApp não está conectado. Escaneie o QR code.' 
            });
        }

        // Formatar número: adicionar @s.whatsapp.net se necessário
        let formattedPhone = phone;
        if (!phone.includes('@')) {
            // Remover caracteres especiais
            formattedPhone = phone.replace(/\D/g, '');
            
            // Garantir que tem o código do Brasil (55)
            if (!formattedPhone.startsWith('55')) {
                // Se tem 10-11 dígitos, é um número brasileiro sem o 55
                if (formattedPhone.length === 10 || formattedPhone.length === 11) {
                    formattedPhone = '55' + formattedPhone;
                }
            }
            
            // Adicionar o sufixo do WhatsApp
            formattedPhone = formattedPhone + '@s.whatsapp.net';
        }

        console.log(`\n📨 Enviando para ${phone} (${type}):`);
        console.log(`   Destino: ${formattedPhone}`);
        console.log(`   Mensagem: ${message.substring(0, 100)}...`);

        // Enviar mensagem
        await sock.sendMessage(formattedPhone, { text: message });

        console.log(`✅ Mensagem enviada com sucesso!\n`);
        
        res.json({ 
            success: true, 
            message: 'Mensagem enviada com sucesso',
            phone: formattedPhone,
            type: type
        });
    } catch (error) {
        console.error('❌ Erro ao enviar:', error.message);
        res.status(500).json({ 
            success: false,
            error: error.message 
        });
    }
});

// Endpoint para verificar status
app.get('/api/status', (req, res) => {
    res.json({
        connected: isConnected,
        server: 'CardapioNet WhatsApp Server',
        version: '1.0.0'
    });
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`
╔════════════════════════════════════════════════════════════╗
║                                                            ║
║  🚀 CardapioNet WhatsApp Server                           ║
║  📍 http://localhost:${PORT}                          ║
║                                                            ║
║  Aguardando conexão do WhatsApp...                         ║
║  Escaneie o QR code com seu celular em 30 segundos        ║
║                                                            ║
╚════════════════════════════════════════════════════════════╝
    `);
    connectWhatsApp();
});

// Tratar erros não capturados
process.on('uncaughtException', (err) => {
    console.error('❌ Erro não tratado:', err);
});
