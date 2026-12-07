// Worker de pagamento (F3). Laco que chama processarPagamentosVencidos(new Date())
// periodicamente: resolve os Payment vencidos cujo ingresso ainda esta pending,
// transitando para confirmed/declined de forma condicional. A funcao vive em
// services/payment-worker.ts (testavel, com relogio injetavel).
import { env } from "./config/env";
import { processarPagamentosVencidos } from "./services/payment-worker";

// Intervalo de polling. O tempo observado de confirmacao do cartao rapido (0001)
// e o atraso sorteado pelo gateway MAIS, no pior caso, um intervalo inteiro de
// polling. Com a faixa rapida em ate 3000ms (ver gateway-sim.ts) e este polling
// em 500ms, o pior caso fica ~3500ms, com folga dentro dos 5s exigidos. Baixar a
// faixa do gateway e este intervalo foram as duas alavancas apontadas na correcao.
const INTERVALO_MS = 500;

function iniciar(): void {
  console.log(`Worker da Catraca iniciado (ambiente ${env.NODE_ENV}).`);
  setInterval(() => {
    void processarPagamentosVencidos(new Date())
      .then((resumo) => {
        if (resumo.processados > 0) {
          console.log(
            `Pagamentos processados: ${resumo.processados} ` +
              `(confirmados ${resumo.confirmados}, recusados ${resumo.recusados}).`,
          );
        }
      })
      .catch((erro) => {
        console.error("Falha ao processar pagamentos vencidos:", erro);
      });
  }, INTERVALO_MS);
}

iniciar();
