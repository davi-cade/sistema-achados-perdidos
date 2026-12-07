
// Obtendo as listas de cards da página
const lista_24h = document.getElementById("lista-24h")
const lista_semana = document.getElementById("lista-semana")

// Função responsável por consultar os pertences no backend
async function carregar_pertences() {

    try {

        // Realizando uma requisição GET para o backend
        const resposta = await fetch("/pertences")

        if (!resposta.ok) {
            throw new Error("Erro ao consultar pertences")
        }

        // Convertendo a resposta em um array de objetos
        const pertences = await resposta.json()

        // Obtendo a data e o horário atuais
        const agora = new Date()

        // Percorrendo todos os pertences cadastrados
        for (const pertence of pertences) {

            // Exibindo somente os objetos encontrados e pendentes
            if (pertence.tipo !== "encontrado" || pertence.status !== "pendente") {
                continue
            }

            // Convertendo a data do pertence para o formato Date
            const data_pertence = new Date(
                pertence.data + "T" + (pertence.horario || "00:00")
            )

            // Calculando quantas horas se passaram
            const horas = (agora - data_pertence) / (1000 * 60 * 60)

            // Ignorando datas inválidas ou futuras
            if (isNaN(horas) || horas < 0) {
                continue
            }

            // Adicionando os pertences encontrados nas últimas 24 horas
            if (horas <= 24 && lista_24h.children.length < 3) {
                lista_24h.appendChild(criar_card(pertence))
            }

            // Adicionando os pertences encontrados nos últimos 7 dias
            if (horas <= 168 && lista_semana.children.length < 3) {
                lista_semana.appendChild(criar_card(pertence))
            }

        }

        // Exibindo mensagens caso não existam pertences
        if (lista_24h.children.length === 0) {
            lista_24h.textContent = "Nenhum pertence encontrado nas últimas 24 horas."
        }

        if (lista_semana.children.length === 0) {
            lista_semana.textContent = "Nenhum pertence encontrado nos últimos 7 dias."
        }

    } catch (erro) {

        // Exibindo uma mensagem caso ocorra algum erro
        lista_24h.textContent = "Erro ao carregar os pertences."
        lista_semana.textContent = "Erro ao carregar os pertences."

        console.log(erro)

    }

}

// Função responsável por criar um card
function criar_card(pertence) {

    // Criando o link do card
    const card = document.createElement("a")

    card.className = "card-objeto"
    card.href = "detalhes.html?id=" + pertence.id

    // Verificando se o pertence possui uma imagem
    if (pertence.imagem) {

        const imagem = document.createElement("img")

        imagem.src = pertence.imagem
        imagem.alt = pertence.nome
        imagem.className = "imagem-pertence"

        card.appendChild(imagem)

    } else {

        // Criando um espaço para pertences sem imagem
        const imagem = document.createElement("span")

        imagem.className = "imagem-placeholder"
        imagem.textContent = "Sem imagem"

        card.appendChild(imagem)

    }

    // Criando a área de informações do card
    const informacoes = document.createElement("div")

    informacoes.className = "informacoes-card"

    // Criando o nome do pertence
    const nome = document.createElement("h3")
    nome.textContent = pertence.nome

    // Criando a categoria do pertence
    const categoria = document.createElement("p")
    categoria.textContent = pertence.categoria

    // Criando o local onde o pertence foi encontrado
    const local = document.createElement("p")
    local.textContent = "Local: " + pertence.local

    // Adicionando as informações ao card
    informacoes.appendChild(nome)
    informacoes.appendChild(categoria)
    informacoes.appendChild(local)

    card.appendChild(informacoes)

    return card

}

// Carregando os pertences caso exista um usuário identificado
if (usuario) {
    carregar_pertences()
}
