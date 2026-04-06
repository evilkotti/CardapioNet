# Configuração WhatsApp - CardapioNet

## 🚀 Visão Geral

O sistema está pronto para enviar mensagens de pedidos via WhatsApp do seu celular, sem usar API paga. Para funcionar, você precisa ter um servidor local rodando (Baileys ou Evolution API) que conecta ao WhatsApp do celular.

## ⚙️ Variáveis de Ambiente

No arquivo `.env`, configure:

```env
WHATSAPP_ENABLED=true
WHATSAPP_WEBHOOK_URL=http://localhost:3000/api/send-message
```

## 🔧 Opção 1: Baileys (Recomendado - Mais Fácil)

### Instalação

1. Clone o repositório Baileys:
```bash
git clone https://github.com/adiwajshing/Baileys.git
cd Baileys
npm install
```

2. Crie um arquivo `server.js` na pasta Baileys:

```javascript
const express = require('express');
const makeWASocket = require('@adiwajshing/baileys');
const { DisconnectReason, useSingleFileAuthState } = require('@adiwajshing/baileys');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const PORT = 3000;
let sock = null;

// Inicializar conexão WhatsApp
async function connectWhatsApp() {
    const { state, saveCreds } = useSingleFileAuthState('./auth_info_multi.json');
    
    sock = makeWASocket({
        auth: state,
        printQRInTerminal: true
    });

    sock.ev.on('creds.update', saveCreds);
    sock.ev.on('connection.update', (update) => {
        const { connection, lastDisconnect } = update;
        if (connection === 'close') {
            if (lastDisconnect.error?.output?.statusCode !== DisconnectReason.loggedOut) {
                connectWhatsApp();
            }
        } else if (connection === 'open') {
            console.log('✅ WhatsApp conectado com sucesso!');
        }
    });
}

// Endpoint para receber mensagens do Laravel
app.post('/api/send-message', async (req, res) => {
    try {
        const { phone, message, type } = req.body;

        if (!phone || !message) {
            return res.status(400).json({ error: 'Phone and message required' });
        }

        if (!sock) {
            return res.status(503).json({ error: 'WhatsApp não está conectado' });
        }

        // Formatar número: 552199999999@s.whatsapp.net
        const formattedPhone = phone.includes('@') ? phone : `${phone}@s.whatsapp.net`;

        // Enviar mensagem
        await sock.sendMessage(formattedPhone, { text: message });

        console.log(`📨 Mensagem enviada para ${phone} (${type})`);
        res.json({ success: true, message: 'Mensagem enviada' });
    } catch (error) {
        console.error('❌ Erro ao enviar:', error.message);
        res.status(500).json({ error: error.message });
    }
});

// Iniciar servidor
app.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    connectWhatsApp();
});
```

3. Inicie o servidor:
```bash
node server.js
```

4. Escaneie o QR Code com seu celular em 30 segundos
5. Pronto! As mensagens serão enviadas automaticamente via seu WhatsApp

---

## 🔧 Opção 2: Evolution API

### Instalação com Docker

1. Instale Docker (https://www.docker.com)

2. Crie um arquivo `docker-compose.yml`:

```yaml
version: '3.8'

services:
  evolution-api:
    image: atendai/evolution-api:latest
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - API_URL_BASE=http://localhost:3000
      - API_PREFIX_LOG=evo
      - LOG_LEVEL=INFO
    volumes:
      - ./evolution-data:/app/instances
      - ./evolution-store:/app/store
```

3. Inicie:
```bash
docker-compose up -d
```

4. Acesse a interface em http://localhost:3000
5. Crie uma instância e conecte seu WhatsApp
6. Copie o webhook URL fornecido

---

## 📋 Fluxo de Funcionamento

1. **Cliente faz pedido** → `POST /restaurant-slug/order`
2. **Backend salva pedido** → Tabela `orders`
3. **Frontend chama** → `POST /restaurant-slug/order/send-messages`
4. **Backend envia para webhook** → `http://localhost:3000/api/send-message`
5. **Webhook envia via WhatsApp** → Celular recebe mensagem

---

## 🧪 Testar Manualmente

### Teste do endpoint POST

```bash
curl -X POST http://localhost:3000/api/send-message \
  -H "Content-Type: application/json" \
  -d '{
    "phone": "5511999999999",
    "message": "Teste de mensagem",
    "type": "teste"
  }'
```

---

## 🛡️ Segurança

- ✅ Webhook URL não é exposta no frontend
- ✅ Configuração apenas no backend
- ✅ Logs registram todas as tentativas
- ✅ Tratamento de erros gracioso

---

## 🐛 Troubleshooting

### "WhatsApp não está conectado"
- Verifique se o servidor está rodando: `lsof -i :3000` (Mac/Linux) ou `netstat -ano | findstr :3000` (Windows)
- Reinicie o servidor e escaneie o QR code novamente

### Mensagens não estão sendo enviadas
- Verifique os logs em `storage/logs/laravel.log`
- Certifique-se de que `WHATSAPP_WEBHOOK_URL` está correto
- Teste o webhook manualmente com curl

### "Telefone inválido"
- Certifique-se de que o formato é: `5511999999999` (sem formatação)

---

## 📞 Suporte

Para mais detalhes:
- Baileys: https://github.com/adiwajshing/Baileys
- Evolution API: https://github.com/EvolutionAPI/evolution-api
