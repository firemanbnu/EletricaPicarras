"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  METROS_POR_CELULA,
  resumoComodo,
  resumoGeral,
  retanguloDeArrasto,
  type Comodo,
} from "@/lib/croqui/geometria";
import { OPCOES_PADRAO, cargasDoComodo, dimensionarPlanta, type OpcoesPlanta } from "@/lib/croqui/circuitos";
import { TIPOS_PONTO, comodoDaCelula, gerarPontosAutomaticos, rotuloTipo, type Ponto, type TipoPonto } from "@/lib/croqui/pontos";
import type { TipoComodo } from "@/lib/nbr5410/dimensionamento";

const COLUNAS = 40;
const LINHAS = 30;
const TAMANHO = 20; // px por célula
const CHAVE_ARMAZENAMENTO = "croqui-planta-v1";

const TIPOS_COMODO: { value: TipoComodo; label: string }[] = [
  { value: "sala_dormitorio", label: "Sala / dormitório" },
  { value: "cozinha_servico", label: "Cozinha / área de serviço" },
  { value: "banheiro", label: "Banheiro" },
  { value: "varanda", label: "Varanda" },
  { value: "outro", label: "Outro cômodo" },
];

const LETRA: Record<TipoPonto, string> = { tomada: "T", luminaria: "L", interruptor: "I", chuveiro: "C", ar_condicionado: "A" };

type Modo = "comodo" | TipoPonto;
type Arrasto = { x0: number; y0: number; x1: number; y1: number };

type Estado = { comodos: Comodo[]; pontos: Ponto[]; opcoes: OpcoesPlanta };

export default function CroquiPage() {
  const [comodos, setComodos] = useState<Comodo[]>([]);
  const [pontos, setPontos] = useState<Ponto[]>([]);
  const [opcoes, setOpcoes] = useState<OpcoesPlanta>(OPCOES_PADRAO);
  const [modo, setModo] = useState<Modo>("comodo");
  const [selecionado, setSelecionado] = useState<string | null>(null);
  const [arrasto, setArrasto] = useState<Arrasto | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [carregado, setCarregado] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);

  // Carrega a planta salva neste navegador.
  useEffect(() => {
    try {
      const bruto = localStorage.getItem(CHAVE_ARMAZENAMENTO);
      if (bruto) {
        const e = JSON.parse(bruto) as Estado;
        setComodos(e.comodos ?? []);
        setPontos(e.pontos ?? []);
        setOpcoes({ ...OPCOES_PADRAO, ...(e.opcoes ?? {}) });
      }
    } catch {
      setAviso("Não foi possível ler a planta salva; começando em branco.");
    }
    setCarregado(true);
  }, []);

  // Salva a cada alteração (depois de carregar).
  useEffect(() => {
    if (!carregado) return;
    try {
      const e: Estado = { comodos, pontos, opcoes };
      localStorage.setItem(CHAVE_ARMAZENAMENTO, JSON.stringify(e));
    } catch {
      setAviso("Não foi possível salvar neste navegador.");
    }
  }, [comodos, pontos, opcoes, carregado]);

  const celula = (e: React.PointerEvent) => {
    const rect = svgRef.current!.getBoundingClientRect();
    const x = Math.min(COLUNAS - 1, Math.max(0, Math.floor((e.clientX - rect.left) / TAMANHO)));
    const y = Math.min(LINHAS - 1, Math.max(0, Math.floor((e.clientY - rect.top) / TAMANHO)));
    return { x, y };
  };

  function onDown(e: React.PointerEvent) {
    const { x, y } = celula(e);
    if (modo === "comodo") {
      svgRef.current?.setPointerCapture(e.pointerId);
      setArrasto({ x0: x, y0: y, x1: x, y1: y });
      return;
    }
    const comodo = comodoDaCelula(x, y, comodos);
    if (!comodo) {
      setAviso("Coloque o ponto dentro de um cômodo.");
      return;
    }
    const tipo = TIPOS_PONTO.find((t) => t.value === modo)!;
    setAviso(null);
    setPontos((lista) => [
      ...lista,
      { id: crypto.randomUUID(), tipo: modo, x, y, comodoId: comodo.id, potenciaVA: tipo.potenciaPadraoVA, origem: "manual" },
    ]);
  }

  function onMove(e: React.PointerEvent) {
    if (!arrasto) return;
    const { x, y } = celula(e);
    setArrasto({ ...arrasto, x1: x, y1: y });
  }

  function onUp() {
    if (!arrasto) return;
    const r = retanguloDeArrasto(arrasto.x0, arrasto.y0, arrasto.x1, arrasto.y1);
    const novo: Comodo = { id: crypto.randomUUID(), nome: `Cômodo ${comodos.length + 1}`, tipo: "outro", ...r };
    setComodos((lista) => [...lista, novo]);
    setSelecionado(novo.id);
    setArrasto(null);
  }

  function atualizarComodo(id: string, mudanca: Partial<Comodo>) {
    setComodos((lista) => lista.map((c) => (c.id === id ? { ...c, ...mudanca } : c)));
  }

  function removerComodo(id: string) {
    setComodos((lista) => lista.filter((c) => c.id !== id));
    setPontos((lista) => lista.filter((p) => p.comodoId !== id));
    setSelecionado(null);
  }

  function atualizarPonto(id: string, mudanca: Partial<Ponto>) {
    setPontos((lista) => lista.map((p) => (p.id === id ? { ...p, ...mudanca } : p)));
  }

  function gerarAutomaticos() {
    const manuais = pontos.filter((p) => p.origem === "manual");
    const novos = gerarPontosAutomaticos(comodos, (c) => resumoComodo(c).tomadasMinimas, () => crypto.randomUUID());
    setPontos([...manuais, ...novos]);
    setAviso("Pontos mínimos gerados. Os pontos manuais foram mantidos.");
  }

  const atual = comodos.find((c) => c.id === selecionado) ?? null;
  const totais = useMemo(() => resumoGeral(comodos), [comodos]);
  const circuitos = useMemo(() => {
    try {
      return { lista: dimensionarPlanta(comodos, opcoes, pontos), erro: null as string | null };
    } catch (err) {
      return { lista: [], erro: err instanceof Error ? err.message : "Erro no cálculo" };
    }
  }, [comodos, opcoes, pontos]);
  const previa = arrasto ? retanguloDeArrasto(arrasto.x0, arrasto.y0, arrasto.x1, arrasto.y1) : null;

  return (
    <main className="container py-8 space-y-6">
      <div>
        <div className="flex items-center justify-between gap-3">
          <h1 className="text-2xl font-semibold">Croqui da planta</h1>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              await fetch("/api/logout", { method: "POST" });
              window.location.href = "/login";
            }}
          >
            Sair
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          Desenhe os cômodos, lance os pontos e veja os circuitos. Escala da grade: {METROS_POR_CELULA} m por quadrado.
          Estimativa com base nos mínimos da NBR 5410; não substitui o projeto assinado por profissional habilitado.
        </p>
        {aviso && <p className="mt-2 text-sm text-amber-700">{aviso}</p>}
      </div>

      <div className="flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2">
          <span>Modo:</span>
          <select
            className="h-9 rounded-md border bg-transparent px-3"
            value={modo}
            onChange={(e) => setModo(e.target.value as Modo)}
          >
            <option value="comodo">Desenhar cômodo</option>
            {TIPOS_PONTO.map((t) => (
              <option key={t.value} value={t.value}>Lançar ponto: {t.label}</option>
            ))}
          </select>
        </label>
        <Button variant="outline" onClick={gerarAutomaticos} disabled={comodos.length === 0}>
          Gerar pontos mínimos
        </Button>
        <Button variant="outline" onClick={() => setPontos((l) => l.filter((p) => p.origem === "manual"))}>
          Remover pontos automáticos
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            if (confirm("Apagar toda a planta deste navegador?")) {
              setComodos([]);
              setPontos([]);
              setSelecionado(null);
            }
          }}
        >
          Limpar tudo
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardContent className="overflow-auto p-4">
            <svg
              ref={svgRef}
              width={COLUNAS * TAMANHO}
              height={LINHAS * TAMANHO}
              className="touch-none select-none bg-white"
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={() => setArrasto(null)}
            >
              {Array.from({ length: COLUNAS + 1 }, (_, i) => (
                <line key={`v${i}`} x1={i * TAMANHO} y1={0} x2={i * TAMANHO} y2={LINHAS * TAMANHO} stroke="#e5e7eb" />
              ))}
              {Array.from({ length: LINHAS + 1 }, (_, i) => (
                <line key={`h${i}`} x1={0} y1={i * TAMANHO} x2={COLUNAS * TAMANHO} y2={i * TAMANHO} stroke="#e5e7eb" />
              ))}
              {comodos.map((c) => (
                <g
                  key={c.id}
                  onPointerDown={(e) => {
                    if (modo !== "comodo") return;
                    e.stopPropagation();
                    setSelecionado(c.id);
                  }}
                >
                  <rect
                    x={c.x * TAMANHO}
                    y={c.y * TAMANHO}
                    width={c.w * TAMANHO}
                    height={c.h * TAMANHO}
                    fill={c.id === selecionado ? "#fde68a" : "#dbeafe"}
                    stroke="#1e3a8a"
                    strokeWidth={2}
                  />
                  <text x={c.x * TAMANHO + 4} y={c.y * TAMANHO + 14} fontSize={12} fill="#1e3a8a">
                    {c.nome}
                  </text>
                </g>
              ))}
              {pontos.map((p) => (
                <g key={p.id} pointerEvents="none">
                  <circle
                    cx={p.x * TAMANHO + TAMANHO / 2}
                    cy={p.y * TAMANHO + TAMANHO / 2}
                    r={8}
                    fill={p.origem === "automatico" ? "#f5f5f4" : "#ffffff"}
                    stroke={p.tipo === "chuveiro" || p.tipo === "ar_condicionado" ? "#b45309" : "#166534"}
                    strokeWidth={2}
                  />
                  <text
                    x={p.x * TAMANHO + TAMANHO / 2}
                    y={p.y * TAMANHO + TAMANHO / 2 + 4}
                    fontSize={11}
                    textAnchor="middle"
                    fill="#111827"
                  >
                    {LETRA[p.tipo]}
                  </text>
                </g>
              ))}
              {previa && (
                <rect
                  x={previa.x * TAMANHO}
                  y={previa.y * TAMANHO}
                  width={previa.w * TAMANHO}
                  height={previa.h * TAMANHO}
                  fill="none"
                  stroke="#dc2626"
                  strokeDasharray="4 3"
                  strokeWidth={2}
                />
              )}
            </svg>
            <p className="mt-2 text-xs text-muted-foreground">
              T tomada · L luminária · I interruptor · C chuveiro · A ar-condicionado. Pontos automáticos aparecem em cinza.
            </p>
          </CardContent>
        </Card>

        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Cômodo selecionado</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {!atual && <p className="text-sm text-muted-foreground">Clique em um cômodo (modo desenhar) para editar.</p>}
              {atual && (
                <>
                  <Input value={atual.nome} onChange={(e) => atualizarComodo(atual.id, { nome: e.target.value })} />
                  <select
                    className="h-9 w-full rounded-md border bg-transparent px-3 text-sm"
                    value={atual.tipo}
                    onChange={(e) => atualizarComodo(atual.id, { tipo: e.target.value as TipoComodo })}
                  >
                    {TIPOS_COMODO.map((t) => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                  <ResumoComodo comodo={atual} pontos={pontos} />
                  <Button variant="destructive" onClick={() => removerComodo(atual.id)}>Remover cômodo</Button>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Pontos lançados ({pontos.length})</CardTitle>
            </CardHeader>
            <CardContent className="max-h-72 space-y-2 overflow-auto text-sm">
              {pontos.length === 0 && <p className="text-muted-foreground">Nenhum ponto ainda.</p>}
              {pontos.map((p) => (
                <div key={p.id} className="flex items-center justify-between gap-2 border-b pb-2">
                  <span>
                    {rotuloTipo(p.tipo)} · {comodos.find((c) => c.id === p.comodoId)?.nome ?? "fora de cômodo"} ·{" "}
                    <span className="text-muted-foreground">{p.origem === "automatico" ? "auto" : "manual"}</span>
                  </span>
                  <span className="flex items-center gap-2">
                    <Input
                      type="number"
                      min={0}
                      className="h-8 w-24"
                      value={p.potenciaVA}
                      onChange={(e) => atualizarPonto(p.id, { potenciaVA: Number(e.target.value) || 0 })}
                    />
                    <span>VA</span>
                    <Button variant="ghost" size="sm" onClick={() => setPontos((l) => l.filter((x) => x.id !== p.id))}>
                      ✕
                    </Button>
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Total da planta</CardTitle>
            </CardHeader>
            <CardContent className="space-y-1 text-sm">
              <p>Área total: {totais.areaM2.toFixed(2)} m²</p>
              <p>Iluminação mínima: {totais.iluminacaoVA} VA</p>
              <p>Tomadas mínimas: {totais.tomadasMinimas} pontos ({totais.tomadasVA} VA)</p>
              <p className="text-muted-foreground">Cômodos: {comodos.length}</p>
            </CardContent>
          </Card>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Circuitos e cabos (NBR 5410)</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3 text-sm">
            <label className="space-y-1">
              <span>Comprimento padrão do circuito (m)</span>
              <Input
                type="number"
                min={1}
                value={opcoes.comprimentoPadrao}
                onChange={(e) => setOpcoes({ ...opcoes, comprimentoPadrao: Number(e.target.value) || 1 })}
              />
            </label>
            <label className="space-y-1">
              <span>Carga máxima por circuito de tomadas gerais (VA)</span>
              <Input
                type="number"
                min={500}
                value={opcoes.limiteCargaTomadasVA}
                onChange={(e) => setOpcoes({ ...opcoes, limiteCargaTomadasVA: Number(e.target.value) || 500 })}
              />
            </label>
            <label className="space-y-1">
              <span>Isolação</span>
              <select
                className="h-9 w-full rounded-md border bg-transparent px-3"
                value={opcoes.isolacao}
                onChange={(e) => setOpcoes({ ...opcoes, isolacao: e.target.value as OpcoesPlanta["isolacao"] })}
              >
                <option value="PVC">PVC 70 °C</option>
                <option value="EPR_XLPE">EPR/XLPE 90 °C</option>
              </select>
            </label>
          </div>

          {circuitos.erro && <p className="text-sm text-red-600">{circuitos.erro}</p>}

          {circuitos.lista.length === 0 && !circuitos.erro && (
            <p className="text-sm text-muted-foreground">Desenhe cômodos para gerar os circuitos.</p>
          )}

          {circuitos.lista.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-muted-foreground">
                  <tr>
                    <th className="py-2 pr-3">Circuito</th>
                    <th className="pr-3">Cômodos</th>
                    <th className="pr-3">Carga</th>
                    <th className="pr-3">Ib</th>
                    <th className="pr-3">Disjuntor</th>
                    <th className="pr-3">Cabo</th>
                    <th className="pr-3">Queda</th>
                    <th className="pr-3">Situação</th>
                  </tr>
                </thead>
                <tbody>
                  {circuitos.lista.map((ct) => (
                    <tr key={ct.nome} className="border-t align-top">
                      <td className="py-2 pr-3 font-medium">{ct.nome}</td>
                      <td className="pr-3">{ct.comodos.join(", ")}</td>
                      <td className="pr-3">{ct.potenciaVA} VA</td>
                      <td className="pr-3">{ct.resultado.correnteProjeto.toFixed(1)} A</td>
                      <td className="pr-3">{ct.resultado.disjuntorA} A</td>
                      <td className="pr-3">{ct.resultado.secao} mm²</td>
                      <td className="pr-3">{ct.resultado.quedaTensaoPct.toFixed(2)} %</td>
                      <td className="pr-3">{ct.resultado.atendeTodos ? "Atende" : "Revisar"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-3 text-xs text-muted-foreground">
                Não verificados nesta versão: DR, condutor PE e curto-circuito.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  );
}

function ResumoComodo({ comodo, pontos }: { comodo: Comodo; pontos: Ponto[] }) {
  const r = resumoComodo(comodo);
  const k = cargasDoComodo(comodo, pontos);
  return (
    <div className="text-sm space-y-1">
      <p>Área: {r.areaM2.toFixed(2)} m² · Perímetro: {r.perimetroM.toFixed(1)} m</p>
      <p>Iluminação considerada: {k.iluminacaoVA} VA</p>
      <p>Tomadas: {k.tomadasPlacadas} lançadas, mínimo {r.tomadasMinimas} ({k.tomadasVA} VA)</p>
      {k.faltamTomadas > 0 && (
        <p className="text-amber-700">Faltam {k.faltamTomadas} tomada(s) para o mínimo da norma.</p>
      )}
    </div>
  );
}
