// Sessão do proprietário: cookie assinado com HMAC-SHA256 (Web Crypto),
// usável tanto no proxy (edge) quanto nas rotas do servidor.

export const NOME_COOKIE = "ep_sessao";
export const DURACAO_SEGUNDOS = 60 * 60 * 24 * 7; // 7 dias

const enc = new TextEncoder();

function hex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function chave(segredo: string): Promise<CryptoKey> {
  return crypto.subtle.importKey("raw", enc.encode(segredo), { name: "HMAC", hash: "SHA-256" }, false, [
    "sign",
    "verify",
  ]);
}

/** Gera o token "<expiracaoUnix>.<assinatura>". Retorna null se o segredo não estiver configurado. */
export async function criarToken(segredo: string | undefined, agora = Date.now()): Promise<string | null> {
  if (!segredo || segredo.length < 32) return null;
  const exp = Math.floor(agora / 1000) + DURACAO_SEGUNDOS;
  const assinatura = await crypto.subtle.sign("HMAC", await chave(segredo), enc.encode(String(exp)));
  return `${exp}.${hex(assinatura)}`;
}

/** Confere assinatura e validade do token. */
export async function tokenValido(token: string | null | undefined, segredo: string | undefined, agora = Date.now()): Promise<boolean> {
  if (!token || !segredo || segredo.length < 32) return false;
  const [expTxt, assinaturaHex] = token.split(".");
  if (!expTxt || !assinaturaHex || !/^\d+$/.test(expTxt)) return false;
  const exp = Number(expTxt);
  if (exp * 1000 <= agora) return false;
  const bytes = new Uint8Array(assinaturaHex.match(/.{2}/g)?.map((h) => parseInt(h, 16)) ?? []);
  return crypto.subtle.verify("HMAC", await chave(segredo), bytes, enc.encode(expTxt));
}
