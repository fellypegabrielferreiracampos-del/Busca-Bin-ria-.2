// =========================================================
// 1. FUNÇÃO ISOLADA DO ALGORITMO: buscaBinaria(arr, elemento)
// =========================================================

function buscaBinaria(arr, elemento) {
  let inicio = 0;
  let fim = arr.length - 1;
  const passos = [];

  while (inicio <= fim) {
    const meio = Math.floor((inicio + fim) / 2);
    const valorMeio = arr[meio];

    if (valorMeio === elemento) {
      passos.push({
        inicio,
        fim,
        meio,
        achou: true,
        mensagem: `Índice ${meio} tem o valor ${valorMeio}. Encontrado!`
      });
      return { resultado: meio, passos };
    } else if (valorMeio < elemento) {
      passos.push({
        inicio,
        fim,
        meio,
        achou: false,
        mensagem: `${valorMeio} < ${elemento} → descartando a metade esquerda.`
      });
      inicio = meio + 1;
    } else {
      passos.push({
        inicio,
        fim,
        meio,
        achou: false,
        mensagem: `${valorMeio} > ${elemento} → descartando a metade direita.`
      });
      fim = meio - 1;
    }
  }

  return { resultado: -1, passos };
}

// Exibe o código-fonte da função na tela
document.getElementById("codigo-fonte").textContent = buscaBinaria.toString();

// =========================================================
// 2. VALIDAÇÃO E EXEMPLOS PRÉ-DEFINIDOS
// =========================================================

const EXEMPLOS = [
  { arr: "2, 5, 8, 12, 16, 23, 38", alvo: "16" },
  { arr: "10, 20, 30, 40, 50, 60, 70, 80", alvo: "70" },
  { arr: "1, 3, 5, 7, 9, 11", alvo: "4" } // caso não encontrado
];
let indiceExemplo = 0;

function validarEntradas(textoArr, textoAlvo) {
  if (!textoArr.trim()) {
    throw new Error("Digite pelo menos um número na lista.");
  }

  const arr = textoArr.split(",").map((item) => {
    const limpo = item.trim();
    if (limpo === "" || Number.isNaN(Number(limpo))) {
      throw new Error("A lista deve conter apenas números separados por vírgula.");
    }
    return Number(limpo);
  });

  // Verifica se o array está em ordem crescente
  for (let i = 1; i < arr.length; i++) {
    if (arr[i] < arr[i - 1]) {
      throw new Error("A lista precisa estar em ordem crescente para a busca binária.");
    }
  }

  if (textoAlvo.trim() === "" || Number.isNaN(Number(textoAlvo))) {
    throw new Error("Digite um número válido para o elemento a buscar.");
  }

  return { arr, alvo: Number(textoAlvo) };
}

// =========================================================
// 3. HISTÓRICO COM LOCALSTORAGE (LIMITE DE 15 EXECUÇÕES)
// =========================================================

const STORAGE_KEY = "algoritmos_historico";
const MAX_HISTORICO = 15;

function lerHistorico() {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY);
    if (!salvo) return [];
    const dados = JSON.parse(salvo);
    return Array.isArray(dados) ? dados : [];
  } catch {
    return [];
  }
}

function salvarExecucao(entrada, resultado) {
  try {
    const lista = lerHistorico();
    lista.unshift({
      algoritmo: "Busca Binária",
      entrada,
      resultado,
      dataHora: new Date().toLocaleString("pt-BR")
    });
    localStorage.setItem(STORAGE_KEY, JSON.stringify(lista.slice(0, MAX_HISTORICO)));
  } catch {
    // Ignora caso LocalStorage esteja indisponível
  }
}

function renderizarHistorico() {
  const container = document.getElementById("historico-container");
  const lista = lerHistorico();

  if (lista.length === 0) {
    container.innerHTML = `<div class="card"><p>Nenhuma busca registrada ainda.</p></div>`;
    return;
  }

  container.innerHTML = lista.map((item) => `
    <div class="hist-item">
      <div>
        <strong>${item.algoritmo}</strong> — ${item.entrada}<br />
        <span>Resultado: <strong>${item.resultado}</strong></span>
      </div>
      <span class="hist-meta">${item.dataHora}</span>
    </div>
  `).join("");
}

// =========================================================
// 4. NAVEGAÇÃO E RENDERIZAÇÃO VISUAL
// =========================================================

function mudarView(viewId) {
  document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
  document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
  document.getElementById(`view-${viewId}`).classList.add("active");
  const btn = document.querySelector(`.nav-btn[data-view="${viewId}"]`);
  if (btn) btn.classList.add("active");
  if (viewId === "historico") renderizarHistorico();
}

function renderizarPassos(arr, passos) {
  const container = document.getElementById("passos-lista");
  container.innerHTML = passos.map((p, idx) => {
    const celulas = arr.map((valor, i) => {
      let classe = "celula";
      if (i < p.inicio || i > p.fim) classe += " fora";
      if (i === p.meio) classe += p.achou ? " achado" : " meio";
      return `<div class="${classe}">${valor}<small>[${i}]</small></div>`;
    }).join("");

    return `
      <div class="passo-card">
        <p class="passo-texto"><strong>Passo ${idx + 1}:</strong> ${p.mensagem}</p>
        <div class="array-row">${celulas}</div>
      </div>
    `;
  }).join("");
}

// Eventos
document.querySelectorAll("[data-view]").forEach((el) => {
  el.addEventListener("click", (e) => {
    e.preventDefault();
    mudarView(el.dataset.view);
  });
});

document.getElementById("btn-comecar").addEventListener("click", () => mudarView("algoritmo"));

document.getElementById("btn-exemplos").addEventListener("click", () => {
  const ex = EXEMPLOS[indiceExemplo % EXEMPLOS.length];
  indiceExemplo++;
  document.getElementById("input-arr").value = ex.arr;
  document.getElementById("input-alvo").value = ex.alvo;
  document.getElementById("erro-msg").textContent = "";
});

document.getElementById("algo-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const erroEl = document.getElementById("erro-msg");
  const resBox = document.getElementById("resultado-box");
  const resVal = document.getElementById("resultado-valor");
  const passosBox = document.getElementById("passos-box");

  erroEl.textContent = "";

  try {
    const textoArr = document.getElementById("input-arr").value;
    const textoAlvo = document.getElementById("input-alvo").value;
    const { arr, alvo } = validarEntradas(textoArr, textoAlvo);

    const { resultado, passos } = buscaBinaria(arr, alvo);
    const textoResultado = resultado === -1
      ? `-1 (Elemento ${alvo} não encontrado)`
      : `Índice ${resultado} (valor ${arr[resultado]})`;

    // Reinicia animação do resultado
    resBox.classList.add("hidden");
    resBox.classList.toggle("nao-encontrado", resultado === -1);
    void resBox.offsetWidth;
    resVal.textContent = textoResultado;
    resBox.classList.remove("hidden");

    renderizarPassos(arr, passos);
    passosBox.classList.remove("hidden");

    salvarExecucao(`[${arr.join(", ")}] buscando ${alvo}`, textoResultado);
  } catch (erro) {
    erroEl.textContent = erro.message;
    resBox.classList.add("hidden");
    passosBox.classList.add("hidden");
  }
});

document.getElementById("btn-limpar-historico").addEventListener("click", () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignora caso bloqueado
  }
  renderizarHistorico();
});