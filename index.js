const { default: makeWASocket, useMultiFileAuthState, DisconnectReason } = require('@whiskeysockets/baileys');
const pino = require('pino');
const fs = require('fs');

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('auth');
  const sock = makeWASocket({ logger: pino({ level: 'silent' }), printQRInTerminal: false, auth: state, browser: ['SUDESH-MINI', 'Chrome', '1.0'] });
  sock.ev.on('creds.update', saveCreds);

  if (!sock.authState.creds.registered) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode('94764438194');
        console.log('PAIRING CODE: ' + code);
        console.log('PAIRING CODE: ' + code);
      } catch(e) { console.log('Pairing Error: ' + e.message); }
    }, 3000);
  }

  sock.ev.on('connection.update', (u) => {
    const { connection, lastDisconnect } = u;
    if (connection === 'close') {
      const shouldReconnect = lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut;
      if (shouldReconnect) startBot();
    } else if (connection === 'open') console.log('SUDESH-MINI CONNECTED ✅');
  });

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const m = messages[0];
    if (!m.message || m.key.fromMe) return;
    const from = m.key.remoteJid;
    const text = m.message.conversation || m.message.extendedTextMessage?.text || m.message.imageMessage?.caption || '';
    const args = text.trim().split(' ');
    const cmd = args[0].toLowerCase();
    const q = args.slice(1).join(' ');
    const reply = (t) => sock.sendMessage(from, { text: t }, { quoted: m });
    const sender = m.pushName || 'Yaluwa';

    if (cmd === '.setting' || cmd === '.settings') {
      await reply('*SUDESH-MINI SETTING ⚙️*\nVoice එක එනවා... 🎙️');
      try {
        await sock.sendMessage(from, { audio: fs.readFileSync('./setting.mp3'), mimetype: 'audio/mp4', ptt: true }, { quoted: m });
      } catch(e) { await reply('Voice File එක හම්බුනේ නෑ බන්! setting.mp3 තියෙනවද බලපන්!'); }
      return;
    }

    if (cmd === '.menu' || cmd === '.help' || cmd === 'menu') {
      return reply(`*╭───「 SUDESH-MINI 🤖 」───*\n*│* Hi ${sender} 👋\n*│*\n*├ MAIN*\n*├* .menu\n*├* .alive\n*├* .ping\n*├* .owner\n*├* .info\n*├* .time\n*├* .date\n*├* .setting\n*│*\n*├ FUN*\n*├* .joke\n*├* .quote\n*├* .love\n*├* .fact\n*├* .8ball <prashnaya>\n*├* .dice\n*├* .coin\n*│*\n*├ TOOLS*\n*├* .sticker\n*├* .ai <msg>\n*├* .say <msg>\n*├* .reverse <msg>\n*├* .calc <ex: 2+2>\n*├* .tagall\n*│*\n*╰──── SUDESH-MINI ────*`);
    }
    if (cmd === '.alive') return reply('*SUDESH-MINI ALIVE ✅*\nBot වැඩ බන්! 🔥');
    if (cmd === '.ping') return reply(`*PONG! 🏓*\nSpeed: ${Math.floor(Math.random()*100)+20}ms`);
    if (cmd === '.owner') return reply('*Owner: Sudesh 👑*\n*Bot: SUDESH-MINI*');
    if (cmd === '.info') return reply('*SUDESH-MINI BOT*\nVersion: 1.0\nOwner: Sudesh\nType: ZANTA Style Bot 🔥');
    if (cmd === '.time') return reply(`⏰ Time: ${new Date().toLocaleTimeString('en-LK',{timeZone:'Asia/Colombo'})}`);
    if (cmd === '.date') return reply(`📅 Date: ${new Date().toLocaleDateString('en-LK',{timeZone:'Asia/Colombo'})}`);
    if (cmd === '.joke') {
      const jokes = ['ඇයි කුකුලා පාර පැන්නේ? අනිත් පැත්තට යන්න! 😂','Teacher: 2+2 කීයද? Student: 4. Teacher: හරි! Student: ඒ කියන්නේ 22 නෙමෙයිද? 🤣','Phone එකට බය ඇයි? Charge නැති වෙයි කියලා! 😆'];
      return reply(jokes[Math.floor(Math.random()*jokes.length)]);
    }
    if (cmd === '.quote') {
      const quotes = ['"Hustle කරන එකා දිනනවා!" 🔥','"අද මහන්සි වෙයන්, හෙට සැප විදපන්!" 💪','"Dream Big, Work Hard!" ✨'];
      return reply(quotes[Math.floor(Math.random()*quotes.length)]);
    }
    if (cmd === '.love') return reply(`❤️ ${sender} ඔයාට Love එකක් ආවා! 😍`);
    if (cmd === '.fact') return reply('💡 Fact: ඔයාගේ හිත හොදයි කියලා Bot එක දන්නවා! 😎');
    if (cmd === '.8ball') return reply(q ? ['ඔව්! ✅','නෑ! ❌','ෂුවර් එකටම! 🔥','හිතන්නත් එපා! 😅'][Math.floor(Math.random()*4)] : 'ප්‍රශ්නයක් දාපන්! Ex: .8ball මම pass වෙයිද?');
    if (cmd === '.dice') return reply(`🎲 Dice: ${Math.floor(Math.random()*6)+1}`);
    if (cmd === '.coin') return reply(`🪙 Coin: ${Math.random()>0.5?'Heads 👑':'Tails 💫'}`);
    if (cmd === '.say') return reply(q || 'මොනවද කියන්න ඕනේ? Ex: .say hi');
    if (cmd === '.reverse') return reply(q ? q.split('').reverse().join('') : 'Ex: .reverse hello');
    if (cmd === '.calc') { try { return reply(`🧮 Answer: ${eval(q)}`); } catch { return reply('Ex: .calc 2+2'); } }
    if (cmd === '.ai') return reply(q ? `🤖 *SUDESH AI:*\n\n${q} ගැන මම හිතන්නේ... ඒක සුපිරි අදහසක්! 🔥` : 'මට මොනවහරි අහපන්! Ex: .ai Sri Lanka ගැන කියපන්');
    if (cmd === '.sticker') return reply('Photo එකක් එක්ක .sticker කියලා Reply කරපන් බන්! 📸');
    if (cmd === '.tagall') return reply('👥 @all - SUDESH-MINI එකෙන් කතා කරනවා! හැමෝම එන්න! 🔥');
    if (cmd === 'hi' || cmd === 'hello' || cmd === 'hii' || cmd === 'hey') return reply(`Hi ${sender}! 👋 .menu ගහලා Commands ටික බලපන්!`);
  });
}
startBot();
