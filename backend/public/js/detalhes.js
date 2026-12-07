
// Obtendo o ID do pertence pela URL
const idPertence = new URLSearchParams(
    window.location.search
).get("id")

const botaoAtualizar = document.querySelector("#atualizar")
const botaoMeu = document.querySelector("#meu")
const botaoConheco = document.querySelector("#conheco")

// Consultando os dados do pertence
async function carregarDetalhes() {
    if (!usuario) return

    try {
        const resposta = await fetch("/pertences/" + idPertence)

        if (!resposta.ok) {
            throw new Error("Pertence não encontrado")
        }

        const pertence = await resposta.json()

        document.querySelector("#nome").textContent =
            pertence.nome

        document.querySelector("#categoria").textContent =
            pertence.categoria

        document.querySelector("#descricao").textContent =
            pertence.descricao

        document.querySelector("#local").textContent =
            pertence.local

        // Formatando a data
        const data = pertence.data.split("-").reverse().join("/")

        document.querySelector("#data").textContent =
            data + (pertence.horario ? " às " + pertence.horario : "")

        // Identificando a situação atual
        const situacao = pertence.status === "devolvido"
            ? "devolvido"
            : pertence.tipo

        document.querySelector("#situacao").textContent =
            situacao.charAt(0).toUpperCase() + situacao.slice(1)

        // Exibindo a imagem quando existir
        if (pertence.imagem) {
            const imagem = document.createElement("img")

            imagem.className = "imagem-placeholder"
            imagem.style.objectFit = "cover"
            imagem.src = pertence.imagem
            imagem.alt = pertence.nome

            const placeholder =
                document.querySelector(".imagem-placeholder")

            if (placeholder) {
                placeholder.replaceWith(imagem)
            }
        }

        // Exibindo as ações disponíveis
        botaoMeu.hidden = situacao !== "encontrado"

        botaoConheco.hidden = situacao === "devolvido"

        botaoConheco.textContent = situacao === "perdido"
            ? "Encontrei o objeto"
            : "Conheço o dono"

        // Mostrando o botão de atualização somente ao funcionário
        botaoAtualizar.hidden =
            usuario.tipo !== "funcionario" ||
            situacao === "devolvido"

        if (!botaoAtualizar.hidden) {
            const novoStatus = situacao === "perdido"
                ? "encontrado"
                : "devolvido"

            botaoAtualizar.textContent =
                "Marcar como " + novoStatus

            botaoAtualizar.onclick = function() {
                atualizarSituacao(novoStatus)
            }
        }

    } catch (erro) {
        document.querySelector("#nome").textContent =
            erro.message
    }
}

// Atualizando a situação no banco de dados
async function atualizarSituacao(status) {

    if (!confirm("Confirma marcar como " + status + "?")) {
        return
    }

    botaoAtualizar.disabled = true

    try {
        const resposta = await fetch("/pertences/" + idPertence, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                status: status,
                usuario_id: usuario.id
            })
        })

        const resultado = await resposta.json()

        if (!resposta.ok) {
            alert(resultado.mensagem)
            return
        }

        window.location.reload()

    } catch (erro) {
        alert("Não foi possível atualizar a situação.")

    } finally {
        botaoAtualizar.disabled = false
    }
}

// Orientando os alunos sobre a devolução
botaoMeu.addEventListener("click", function() {
    alert("Procure a instituição para confirmar a propriedade.")
})

botaoConheco.addEventListener("click", function() {
    alert("Entre em contato com a instituição para informar sobre o objeto.")
})

carregarDetalhes()
