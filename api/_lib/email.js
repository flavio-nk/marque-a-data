// Envio de e-mails (código de confirmação, recuperação de senha, recibo).
// Produção: serviço Resend, com as variáveis RESEND_API_KEY e EMAIL_FROM (ex.: "Marque a data <nao-responda@seudominio.com.br>").
// Local (fora do Vercel) e sem as variáveis: o e-mail vai para .data/outbox.json e para o terminal.
import fs from 'node:fs';
import path from 'node:path';
import { httpError } from './http.js';

const OUTBOX = path.join(process.cwd(), '.data', 'outbox.json');

// Endereço público das imagens da marca nos e-mails (os leitores de e-mail precisam de endereço completo).
const SITE_URL = String(process.env.PUBLIC_URL || 'https://marqueadata.com.br').replace(/\/+$/, '');

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Versão em HTML do e-mail, com a marca (manual da marca, seção 07 — "troca automática + placa"):
// fundo papel e logo com placa em todo leitor; quem segue o modo escuro (Apple Mail, Mail do iPhone,
// Outlook no Mac) troca para a versão clara do logo. O Gmail não troca e fica com a placa.
// O texto continua o mesmo: parágrafo só com o código vira o código em destaque; parágrafo só com um
// link vira o botão laranja (texto em tinta), com o endereço por extenso embaixo.
export function emailHtml(subject, text) {
  const paras = String(text || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const body = paras.map((p) => {
    if (/^\d{6}$/.test(p)) {
      return '<p style="margin:0 0 20px;font:700 34px/1.1 Inter,Arial,sans-serif;letter-spacing:.12em;color:#161513" class="tx">' + esc(p) + '</p>';
    }
    if (/^https?:\/\/\S+$/.test(p)) {
      return '<p style="margin:4px 0 22px"><a href="' + esc(p) + '" style="display:inline-block;padding:13px 22px;border-radius:999px;background:#E8601C;color:#161513;font:700 15px Inter,Arial,sans-serif;text-decoration:none">Abrir o link</a></p>' +
        '<p style="margin:0 0 18px;font:13px/1.5 Inter,Arial,sans-serif;color:#5C5750;word-break:break-all" class="tx2">' + esc(p) + '</p>';
    }
    return '<p style="margin:0 0 16px;font:15px/1.55 Inter,Arial,sans-serif;color:#2A2724" class="tx">' + esc(p).replace(/\n/g, '<br>') + '</p>';
  }).join('');
  return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<meta name="color-scheme" content="light dark"><meta name="supported-color-schemes" content="light dark">' +
    '<title>' + esc(subject) + '</title><style>' +
    '@media (prefers-color-scheme: dark){' +
    '.logo-claro{display:none!important}.logo-escuro{display:block!important;max-height:none!important;overflow:visible!important}' +
    'body,.fundo{background:#161513!important}.lk{color:#F08A4B!important}.cartao{background:#1F1D1A!important}.tx{color:#F4F1EA!important}.tx2,.rodape{color:#BDB6A8!important}}' +
    '</style></head>' +
    '<body style="margin:0;padding:0;background:#F4F1EA">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" class="fundo" style="background:#F4F1EA"><tr><td align="center" style="padding:32px 16px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px">' +
    '<tr><td align="center" style="padding:0 0 22px">' +
    '<img class="logo-claro" src="' + SITE_URL + '/marca/logo-email-1200.png" width="200" alt="Marque a data" style="display:block;width:200px;height:auto;border:0">' +
    '<!--[if !mso]><!--><div class="logo-escuro" style="display:none;max-height:0;overflow:hidden">' +
    '<img src="' + SITE_URL + '/marca/logo-negativo-1200.png" width="200" alt="Marque a data" style="display:block;width:200px;height:auto;border:0"></div><!--<![endif]-->' +
    '</td></tr>' +
    '<tr><td class="cartao" style="background:#FFFFFF;border-radius:16px;padding:30px 28px">' + body + '</td></tr>' +
    '<tr><td align="center" class="rodape" style="padding:18px 8px 0;font:12px/1.5 Inter,Arial,sans-serif;color:#5C5750">Marque a data · convites digitais · <a href="' + SITE_URL + '" class="lk" style="color:#B5470F">marqueadata.com.br</a></td></tr>' +
    '</table></td></tr></table></body></html>';
}

const configured = () => !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export function emailReady() {
  return configured() || !process.env.VERCEL;
}

export function emailMode() {
  return configured() ? 'resend' : (process.env.VERCEL ? 'missing' : 'local');
}

export async function sendEmail({ to, subject, text }) {
  if (configured()) {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: 'Bearer ' + process.env.RESEND_API_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text, html: emailHtml(subject, text) })
    });
    if (!r.ok) {
      console.error('E-mail não enviado:', r.status, (await r.text().catch(() => '')).slice(0, 200));
      throw httpError(502, 'Não foi possível enviar o e-mail agora. Tente de novo em alguns minutos.');
    }
    return;
  }
  if (process.env.VERCEL) throw httpError(503, 'O envio de e-mails ainda não foi configurado.');
  // local: guarda para os testes e mostra no terminal
  let box = [];
  try { box = JSON.parse(fs.readFileSync(OUTBOX, 'utf8')); } catch (e) { box = []; }
  box.push({ to, subject, text, html: emailHtml(subject, text), at: new Date().toISOString() });
  fs.mkdirSync(path.dirname(OUTBOX), { recursive: true });
  fs.writeFileSync(OUTBOX, JSON.stringify(box.slice(-30), null, 1));
  console.log('[e-mail local] para ' + to + ': ' + subject);
}
