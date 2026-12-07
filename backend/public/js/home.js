
// Selecionando os elementos da página
const listaFeed = document.querySelector("#lista-feed")

let registrosFeed = []
let quantidadeExibida = 0

// Identificando a situação do pertence
function situacaoFeed(pertence) {
    if (pertence.status === "devolvido") {
        return "devolvido"
    }

    return pertence.tipo
}

// Criando os cards dinamicamente
function criarCardFeed(pertence) {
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
    const situacao = situacaoFeed(pertence)

    const etiqueta = document.createElement("p")
    etiqueta.className = "situacao-card situacao-" + situacao
    etiqueta.textContent =
        situacao.charAt(0).toUpperCase() + situacao.slice(1)

    info.append(nome, categoria, local, etiqueta)
    card.append(imagem, info)

    return card
}

// Exibindo nove registros de cada vez
function mostrarMais() {
    const proximos = registrosFeed.slice(
        quantidadeExibida,
        quantidadeExibida + 9
    )

    for (const pertence of proximos) {
        listaFeed.append(criarCardFeed(pertence))
    }

    quantidadeExibida += proximos.length
}

// Buscando todos os registros do banco de dados
async function carregarFeed() {
    if (!usuario) return

    try {
        const resposta = await fetch("/feed")

        if (!resposta.ok) {
            throw new Error("Falha ao consultar o feed")
        }

        registrosFeed = await resposta.json()

        if (registrosFeed.length === 0) {
            listaFeed.textContent = "Nenhum pertence registrado."
            return
        }

        mostrarMais()

    } catch (erro) {
        listaFeed.textContent =
            "Não foi possível carregar os pertences."

        console.log(erro)
    }
}



carregarFeed()


// Acesso ao painel administrativo
const linkAdmin = document.querySelector("#link-admin")

if (linkAdmin && usuario && usuario.tipo === "funcionario") {
    linkAdmin.hidden = false
}
