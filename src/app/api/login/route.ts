import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { criarToken, DURACAO_SEGUNDOS, NOME_COOKIE } from "@/lib/auth/sessao";

export const runtime = "nodejs";

// Compara os hashes SHA-256 para que o tamanho da senha não vaze no tempo de resposta.
function senhaConfere(enviada: string, esperada: string): boolean {
  const a = createHash("sha256").update(enviada).digest();
  const b = createHash("sha256").update(esperada).digest();
  return timingSafeEqual(a, b);
}

export async function POST(req: Request) {
  const senhaConfigurada = process.env.SENHA_DO_ADMINISTRADOR;
  const segredo = process.env.SESSION_SECRET;
  if (!senhaConfigurada || !segredo) {
    return NextResponse.json({ erro: "Login não configurado no servidor." }, { status: 500 });
  }

  let senha = "";
  try {
    const corpo = (await req.json()) as { senha?: unknown };
    senha = typeof corpo.senha === "string" ? corpo.senha : "";
  } catch {
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 });
  }

  // Pequeno atraso em senha errada para dificultar tentativas repetidas.
  if (!senha || !senhaConfere(senha, senhaConfigurada)) {
    await new Promise((r) => setTimeout(r, 800));
    return NextResponse.json({ erro: "Senha incorreta." }, { status: 401 });
  }

  const token = await criarToken(segredo);
  if (!token) {
    return NextResponse.json({ erro: "SESSION_SECRET precisa ter pelo menos 32 caracteres." }, { status: 500 });
  }

  const res = NextResponse.json({ ok: true });
  res.cookies.set(NOME_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACAO_SEGUNDOS,
  });
  return res;
}
