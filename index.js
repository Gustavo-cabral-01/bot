const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

const client = new Client({
    authStrategy: new LocalAuth()
});

client.on('qr', qr => {
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('Bot está pronto!');
});

client.on('message_create', async (msg) => {
    if (!msg.from.includes('@g.us')) return;

    const chat = await msg.getChat();
    const contact = await msg.getContact();

    const texto = msg.body || '';
    const temLink = /https?:\/\/[^\s]+/.test(texto);
    const textoMuitoGrande = texto.length > 380;

    if (temLink || textoMuitoGrande) {
        const motivo = temLink ? "mensagem com link (proibido)" : "mensagem muito grande (mais de 380 caracteres)";

        try {
            await msg.delete(true);
            await chat.sendMessage(`@${contact.id.user} foi removido por ${motivo}.`, {
                mentions: [contact]
            });
            await chat.removeParticipants([contact.id._serialized]);
        } catch (e) {
            console.error('Erro ao remover ou apagar:', e);
        }
    }
});

client.initialize();
