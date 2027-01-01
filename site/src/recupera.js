// Recuperar a conta por e-mail. Quem não cadastra e-mail continua como sempre: aqui só há dados fechados, e o site não abre.
// Quem cadastra deixa uma chave reserva: com ela e o código mandado ao e-mail, cria outra senha sem perder nada.
// Só funciona com BREVO_KEY (chave do serviço de envio) e EMAIL_DE (quem manda), guardados como segredos no Cloudflare. Sem eles, fica desligado.
export const ligado = env => !!(env.BREVO_KEY && env.EMAIL_DE)
export const email = s => { const e = String(s || '').trim().toLowerCase(); return e.length <= 120 && /^[^\s@<>"',;:\\]+@[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(e) ? e : '' }
export const meio = e => { const [a, b] = e.split('@'); return a.slice(0, a.length > 3 ? 2 : 1) + '•••@' + b }
export const limpaC = s => String(s || '').replace(/\D/g, '')
export const sorteia = () => { const u = new Uint32Array(1); do crypto.getRandomValues(u); while (u[0] >= 4200000000); return String(u[0] % 100000000).padStart(8, '0') }
const b64 = u => btoa(String.fromCharCode(...u)), de64 = t => Uint8Array.from(atob(t), c => c.charCodeAt(0)), T = new TextEncoder()
const chave = k => crypto.subtle.importKey('raw', de64(k), 'AES-GCM', false, ['encrypt', 'decrypt'])
// O nome da conta vai junto do lacre: um valor copiado para outra conta não abre.
export async function lacra(k, u, t) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: T.encode(u) }, await chave(k), T.encode(t))); return b64(iv) + '.' + b64(c) }
export async function deslacra(k, u, t) { const [iv, c] = t.split('.').map(de64); return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv, additionalData: T.encode(u) }, await chave(k), c)) }
export async function manda(env, para, codigo, nomes) {
  const c = codigo.slice(0, 4) + ' ' + codigo.slice(4), L = nomes ? ['Alguém pediu para recuperar a conta ligada a este e-mail.', (nomes.length > 1 ? 'Nomes das suas contas: ' : 'Nome da sua conta: ') + nomes.join(', '), 'Código para criar uma senha nova: ' + c, 'Ele vale por 15 minutos. Se não foi você, ignore este e-mail: nada muda na sua conta. Não passe o código para ninguém.'] : ['Para confirmar que este e-mail é seu, digite o código abaixo no aplicativo.', 'Código: ' + c, 'Ele vale por 15 minutos. Se não foi você, ignore este e-mail.']
  L.push("A mesma conta vale no Player's Vault e no Quick Save.")
  const r = await fetch(env.BREVO_URL || 'https://api.brevo.com/v3/smtp/email', { method: 'POST', headers: { 'api-key': env.BREVO_KEY, 'content-type': 'application/json', accept: 'application/json' }, body: JSON.stringify({ sender: { name: "Player's Vault", email: env.EMAIL_DE }, to: [{ email: para }], subject: nomes ? 'Recuperar a sua conta' : 'Confirme o seu e-mail', textContent: L.join('\n\n'), htmlContent: '<div style="font:16px/1.5 sans-serif;max-width:520px">' + L.map(x => '<p>' + x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(c, '<b style="font-size:24px;letter-spacing:2px;white-space:nowrap">' + c + '</b>') + '</p>').join('') + '</div>' }), signal: AbortSignal.timeout(15000) })
  return r.ok
}
// A chave da Brevo vence depois de 90 dias sem uso, e pouca gente esquece a senha: uma vez por semana o próprio site faz uma consulta com ela. Não manda e-mail nenhum.
export const acorda = async env => ligado(env) ? (await fetch((env.BREVO_URL || 'https://api.brevo.com/v3/smtp/email').replace(/email$/, 'statistics/aggregatedReport'), { headers: { 'api-key': env.BREVO_KEY, accept: 'application/json' }, signal: AbortSignal.timeout(15000) })).status : 0
