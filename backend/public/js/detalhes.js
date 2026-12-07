
// Obtendo o ID do pertence informado na URL
const parametros = new URLSearchParams(window.location.search)
const id = parametros.get("id")

// Função responsável por carregar os detalhes do pertence
async function carregar_detalhes() {

    // Verificando se foi informado um ID válido
    if (!id || !Number.isInteger(Number(id)) || Number(id) <= 0) {

        document.getElementById("nome").textContent = "Pertence não informado"
        return

    }

    try {

        // Consultando o pertence pelo ID no backend
        const resposta = await fetch("/pertences/" + id)

        // Verificando se o pertence existe
        if (!resposta.ok) {

            document.getElementById("nome").textContent = "Pertence não encontrado"
            return

        }

        // Convertendo a resposta em um objeto JavaScript
        const pertence = await resposta.json()

        // Preenchendo as informações na página
        document.getElementById("nome").textContent = pertence.nome
        document.getElementById("categoria").textContent = pertence.categoria
        document.getElementById("local").textContent = pertence.local
        document.getElementById("descricao").textContent = pertence.descricao

        // Convertendo a data para o formato brasileiro
        let data = pertence.data.split("-").reverse().join("/")

        // Adicionando o horário caso esteja cadastrado
        if (pertence.horario) {
            data = data + " às " + pertence.horario
        }

        document.getElementById("data").textContent = data

        // Obtendo o espaço destinado à imagem
        const imagem = document.getElementById("imagem")

        // Verificando se existe uma imagem cadastrada
        if (pertence.imagem) {

            imagem.style.backgroundImage = `url("${pertence.imagem}")`
            imagem.style.backgroundSize = "cover"
            imagem.style.backgroundPosition = "center"

            imagem.setAttribute("role", "img")
            imagem.setAttribute("aria-label", pertence.nome)

        } else {

            // Mantendo o espaço original quando não existe imagem
            imagem.textContent = "Sem imagem"
            imagem.style.display = "flex"
            imagem.style.alignItems = "center"
            imagem.style.justifyContent = "center"

        }

        // Liberando os botões apenas para achados disponíveis
        if (pertence.tipo === "encontrado" && pertence.status === "pendente") {

            document.getElementById("pertence-a-mim").disabled = false
            document.getElementById("conheco-dono").disabled = false

        }

    } catch (erro) {

        document.getElementById("nome").textContent = "Erro ao carregar pertence"
        console.log(erro)

    }

}

// Orientando o aluno a procurar a instituição
document.getElementById("pertence-a-mim").addEventListener("click", function() {

    alert("Procure a secretaria ou inspetoria para confirmar que o pertence é seu.")

})

// Orientando o aluno que conhece o proprietário
document.getElementById("conheco-dono").addEventListener("click", function() {

    alert("Informe ao proprietário que o pertence está registrado no sistema.")

})

// Carregando os detalhes caso exista um usuário identificado
if (usuario) {
    carregar_detalhes()
}
