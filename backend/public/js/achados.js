
// Obtendo os elementos da página
const grade = document.getElementById("grade-objetos")
const busca = document.getElementById("busca")
const categorias = document.querySelectorAll(".categoria")

// Armazenando os pertences recebidos do backend
let pertences = []

// Definindo a categoria inicial
let categoria_selecionada = "todos"

// Função responsável por consultar os pertences
async function carregar_pertences() {

    try {

        // Consultando a rota do backend
        const resposta = await fetch("/pertences")

        if (!resposta.ok) {
            throw new Error("Erro ao consultar pertences")
        }

        // Convertendo a resposta em um array de objetos
        pertences = await resposta.json()

        // Exibindo os pertences na página
        exibir_pertences()

    } catch (erro) {

        grade.textContent = "Erro ao carregar os pertences."
        console.log(erro)

    }
}

// Função responsável por exibir e filtrar os pertences
function exibir_pertences() {

    // Limpando os cards da pesquisa anterior
    grade.innerHTML = ""

    // Obtendo o texto digitado no campo de pesquisa
    const texto = busca.value.toLowerCase().trim()

    // Percorrendo os pertences cadastrados
    for (const pertence of pertences) {

        // Exibindo somente os pertences encontrados e pendentes
        if (pertence.tipo !== "encontrado" || pertence.status !== "pendente") {
            continue
        }

        // Verificando a categoria selecionada
        if (categoria_selecionada !== "todos" &&
            pertence.categoria !== categoria_selecionada) {
            continue
        }

        // Verificando se o texto pesquisado está no nome ou descrição
        if (!pertence.nome.toLowerCase().includes(texto) &&
            !pertence.descricao.toLowerCase().includes(texto)) {
            continue
        }

        // Adicionando o card na página
        grade.appendChild(criar_card(pertence))

    }

    // Exibindo uma mensagem caso não existam resultados
    if (grade.children.length === 0) {
        grade.textContent = "Nenhum pertence encontrado."
    }

}

// Função responsável por criar os cards
function criar_card(pertence) {

    const card = document.createElement("a")

    card.className = "card-objeto"
    card.href = "detalhes.html?id=" + pertence.id
    card.setAttribute("aria-label", "Ver detalhes de " + pertence.nome)

    // Verificando se o pertence possui imagem
    if (pertence.imagem) {

        const imagem = document.createElement("img")

        imagem.src = pertence.imagem
        imagem.alt = pertence.nome
        imagem.className = "imagem-placeholder"

        card.appendChild(imagem)

    } else {

        const imagem = document.createElement("span")

        imagem.className = "imagem-placeholder"
        imagem.textContent = "Sem imagem"

        card.appendChild(imagem)

    }

    // Criando as informações do pertence
    const informacoes = document.createElement("div")
    informacoes.className = "informacoes-card"

    const nome = document.createElement("h3")
    nome.textContent = pertence.nome

    const categoria = document.createElement("p")
    categoria.textContent = pertence.categoria

    const local = document.createElement("p")
    local.textContent = "Local: " + pertence.local

    informacoes.appendChild(nome)
    informacoes.appendChild(categoria)
    informacoes.appendChild(local)

    card.appendChild(informacoes)

    return card

}

// Executando a pesquisa sempre que o usuário digitar
busca.addEventListener("input", exibir_pertences)

// Percorrendo os botões de categorias
for (const categoria of categorias) {

    categoria.addEventListener("click", function(evento) {

        // Impedindo o comportamento padrão do link
        evento.preventDefault()

        // Removendo o destaque da categoria anterior
        for (const item of categorias) {
            item.classList.remove("ativa")
        }

        // Destacando a categoria selecionada
        categoria.classList.add("ativa")

        // Obtendo a categoria escolhida
        categoria_selecionada = categoria.dataset.categoria

        // Atualizando os cards
        exibir_pertences()

    })

}

// Carregando os pertences caso exista um usuário identificado
if (usuario) {
    carregar_pertences()
}
