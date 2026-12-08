import { NextResponse, type NextRequest } from "next/server";
import { NOME_COOKIE, tokenValido } from "@/lib/auth/sessao";

// Protege a área do profissional: sem sessão válida, manda para /login.
export async function proxy(req: NextRequest) {
  const token = req.cookies.get(NOME_COOKIE)?.value;
  if (await tokenValido(token, process.env.SESSION_SECRET)) {
    return NextResponse.next();
  }
  const destino = new URL("/login", req.url);
  destino.searchParams.set("next", req.nextUrl.pathname);
  return NextResponse.redirect(destino);
}

export const config = {
  matcher: ["/profissional/:path*"],
};
