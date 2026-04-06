# 🚀 Início Rápido - WhatsApp CardapioNet

## O que foi feito?

O sistema agora está **pronto para enviar mensagens via WhatsApp do seu celular** sem usar API paga!

### Fluxo:
1. Cliente faz pedido na web
2. Backend formata a mensagem
3. Backend envia para um servidor local (Baileys/Evolution)
4. Servidor envia via WhatsApp do seu celular
5. Restaurante recebe a mensagem! 📱

---

## 🛠️ Setup (Windows)

### 1️⃣ Instalar Node.js
- Baixe em: https://nodejs.org/
- Recomendado: Versão LTS (estável)

### 2️⃣ Instalar dependências
Abra um terminal PowerShell/CMD na pasta do projeto (`C:\xampp\htdocs\CardapioNet`) e execute:

```powershell
npm install express @adiwajshing/baileys qrcode-terminal
```

Ou use o script pronto:
```powershell
.\setup-whatsapp.bat
```

### 3️⃣ Iniciar o servidor WhatsApp
```powershell
node whatsapp-server.js
```

Você verá:
```
╔════════════════════════════════════════════════════════════╗
║  🚀 CardapioNet WhatsApp Server                           ║
║  📍 http://localhost:3000                                 ║
║  ✅ WhatsApp conectado com sucesso!                       ║
╚════════════════════════════════════════════════════════════╝
```

### 4️⃣ Escanear QR Code
- Um QR code será exibido no terminal
- Abra WhatsApp no celular
- Vá em: **Configurações → Conectado a computador → Conectar um dispositivo**
- Escaneie o QR code
- ✅ Pronto!

---

## 📋 Verificar Conexão

### No Laravel
Verifique o arquivo `.env`:
```env
WHATSAPP_ENABLED=true
WHATSAPP_WEBHOOK_URL=http://localhost:3000/api/send-message
```

### No Terminal
Abra outra aba do terminal e teste:
```bash
curl -X POST http://localhost:3000/api/send-message \
  -H "Content-Type: application/json" \
  -d '{"phone":"5511999999999", "message":"Teste", "type":"teste"}'
```

---

## 🧪 Testar Fluxo Completo

1. Acesse o menu em: `http://localhost:8000/seu-restaurante-slug`
2. Adicione itens ao carrinho
3. Clique "Ver Sacola"
4. Clique "Fazer Pedido"
5. **Selecione o tipo de pedido** (Comer no local ou Entrega)
6. **Preencha os dados** (mesa ou endereço)
7. **Selecione forma de pagamento**
8. Clique "Confirmar Pedido"
9. Verifique seu WhatsApp! 📱

---

## 🐛 Troubleshooting

### ❌ "WhatsApp não está conectado"
- [ ] Servidor está rodando? (veja se tem "✅ WhatsApp conectado")
- [ ] QR code foi escaneado? (refaça: Ctrl+C e rode novamente)
- [ ] Celular tem WhatsApp aberto? (abra e leave it running)

### ❌ "Error connecting socket"
- [ ] Outra instância rodando na porta 3000?
- [ ] Feche o terminal e tente novamente
- [ ] Ou mude a porta no `.env`: `WHATSAPP_WEBHOOK_URL=http://localhost:3001/api/send-message`

### ✅ Logs para debug
Procure erros em: `storage/logs/laravel.log`

---

## 📁 Arquivos Importantes

| Arquivo | Função |
|---------|--------|
| `whatsapp-server.js` | Servidor Node.js que recebe mensagens e envia via WhatsApp |
| `.env` | Configuração da URL do webhook |
| `config/app.php` | Configuração PHP do WhatsApp |
| `app/Http/Controllers/Public/MenuController.php` | Backend que envia para o webhook |
| `WHATSAPP_SETUP.md` | Documentação completa de setup |

---

## 🔒 Segurança

- ✅ Webhook URL guardada só no backend (`.env`)
- ✅ Frontend nunca vê telefone ou credenciais
- ✅ Localhost (sem exposição na internet por padrão)

---

## 📞 Próximos Passos

Depois que tudo estiver funcionando:

1. **Melhorar UX**: Adicionar feedback visual de "Enviando..."
2. **Notificações**: Quando restaurante muda status, cliente recebe no WhatsApp
3. **Produção**: Use Evolution API em servidor remoto
4. **Admin**: Dashboard para gerenciar credenciais WhatsApp

---

## 💡 Dicas

- Deixe o servidor Node rodando enquanto usar o CardapioNet
- Se precisar de múltiplos aparelhos, use uma porta diferente
- Para desenvolvimento, use `nodemon`: `npm install -g nodemon` e depois `nodemon whatsapp-server.js`

---

## ❓ Dúvidas?

Veja a documentação completa: [WHATSAPP_SETUP.md](./WHATSAPP_SETUP.md)
