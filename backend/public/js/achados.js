
// Selecionando os elementos originais da página
const lista = document.querySelector(".grade-objetos")
const busca = document.querySelector(".campo-busca")
const categorias = document.querySelectorAll(".categoria")

let pertences = []
let categoriaSelecionada = "todos"

// Verificando se o usuário acessou pelo link "ver mais"
const parametros = new URLSearchParams(window.location.search)
const feedCompleto = parametros.get("feed") === "todos"

// Padronizando os textos para facilitar a pesquisa
function normalizar(texto) {
    return String(texto || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .trim()
}

// Identificando a situação atual do pertence
function identificarSituacao(pertence) {
    if (pertence.status === "devolvido") {
        return "devolvido"
    }

    return pertence.tipo
}

// Criando os cards com os dados do banco
function criarCard(pertence) {
    const card = document.createElement("a")

    card.className = "card-objeto"
    card.href = "detalhes.html?id=" + pertence.id

    const imagem = document.createElement(
        pertence.imagem ? "img" : "span"
    )

    imagem.className = pertence.imagem
        ? "imagem-pertence"
        : "imagem-placeholder"

    if (pertence.imagem) {
        imagem.src = pertence.imagem
        imagem.alt = pertence.nome
    } else {
        imagem.textContent = "Sem imagem"
    }

    const info = document.createElement("div")
    info.className = "informacoes-card"

    const nome = document.createElement("h3")
    nome.textContent = pertence.nome

    const categoria = document.createElement("p")
    categoria.textContent = pertence.categoria

    const local = document.createElement("p")
    local.textContent = "Local: " + pertence.local

    // Exibindo a situação do objeto
    const situacao = identificarSituacao(pertence)

    const etiqueta = document.createElement("p")
    etiqueta.className = "situacao-card situacao-" + situacao
    etiqueta.textContent =
        situacao.charAt(0).toUpperCase() + situacao.slice(1)

    info.append(nome, categoria, local, etiqueta)
    card.append(imagem, info)

    return card
}

// Aplicando os filtros de categoria e pesquisa
function filtrarPertences() {
    const pesquisa = normalizar(busca.value)

    const resultado = pertences.filter(function(pertence) {

        const categoriaCorreta =
            categoriaSelecionada === "todos" ||
            normalizar(pertence.categoria) === categoriaSelecionada

        const texto = normalizar(
            pertence.nome + " " +
            pertence.descricao + " " +
            pertence.categoria + " " +
            pertence.local
        )

        const pesquisaCorreta = texto.includes(pesquisa)

        return categoriaCorreta && pesquisaCorreta
    })

    // Exibindo os resultados sem modificar a ordem
    lista.innerHTML = ""

    if (resultado.length === 0) {
        lista.textContent = "Nenhum pertence encontrado."
        return
    }

    for (const pertence of resultado) {
        lista.append(criarCard(pertence))
    }
}

// Atualizando a categoria selecionada
categorias.forEach(function(categoria) {
    categoria.addEventListener("click", function(evento) {
        evento.preventDefault()

        categorias.forEach(function(item) {
            item.classList.remove("ativa")
        })

        categoria.classList.add("ativa")

        categoriaSelecionada = normalizar(
            categoria.textContent
        )

        filtrarPertences()
    })
})

// Filtrando enquanto o usuário digita
busca.addEventListener("input", filtrarPertences)

// Consultando os registros do banco de dados
async function carregarPertences() {
    if (!usuario) return

    try {
        const resposta = await fetch("/feed")

        if (!resposta.ok) {
            throw new Error("Falha ao carregar os registros")
        }

        pertences = await resposta.json()

        // Pelo menu original, mostramos somente os achados disponíveis
        if (!feedCompleto) {
            pertences = pertences.filter(function(pertence) {
                return pertence.tipo === "encontrado" &&
                       pertence.status === "pendente"
            })
        } else {
            document.title = "Achados e Perdidos - Todos os pertences"
        }

        // Garantindo que o último cadastro apareça primeiro
        pertences.sort(function(a, b) {
            return b.id - a.id
        })

        filtrarPertences()

    } catch (erro) {
        lista.textContent = "Erro ao carregar os pertences."
        console.log(erro)
    }
}

carregarPertences()
