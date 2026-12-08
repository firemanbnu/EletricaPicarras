import { redirect } from "next/navigation";

// Projeto separado só para o croqui: a raiz vai direto para a área do profissional.
export default function Home() {
  redirect("/profissional/croqui");
}
