
const lista = document.querySelector("#lista-registros")
const busca = document.querySelector("#busca")
const filtro = document.querySelector("#filtro")

let pertences = []

function identificarSituacao(pertence) {

    if (pertence.status === "devolvido") {
        return "devolvido"
    }

    return pertence.tipo
}

async function carregarPertences() {

    try {

        const resposta = await fetch("/feed")

        if (!resposta.ok) {
            throw new Error("Erro ao consultar os pertences")
        }

        pertences = await resposta.json()

        pertences.sort(function(a, b) {
            return b.id - a.id
        })

        exibirPertences()

    } catch (erro) {
        lista.textContent = "Não foi possível carregar os registros."
        console.log(erro)
    }
}

function criarRegistro(pertence) {

    const card = document.createElement("div")
    card.className = "registro-item"

    if (pertence.imagem) {

        const imagem = document.createElement("img")

        imagem.src = pertence.imagem
        imagem.alt = pertence.nome
        imagem.className = "foto-registro"

        card.append(imagem)
    }

    const nome = document.createElement("h3")
    nome.textContent = pertence.nome

    const categoria = document.createElement("p")
    categoria.textContent = "Categoria: " + pertence.categoria

    const local = document.createElement("p")
    local.textContent = "Local: " + pertence.local

    const descricao = document.createElement("p")
    descricao.textContent = pertence.descricao

    const data = document.createElement("p")
    data.textContent =
        "Data: " + pertence.data.split("-").reverse().join("/")

    const situacao = identificarSituacao(pertence)

    const etiqueta = document.createElement("span")
    etiqueta.className = "situacao-card situacao-" + situacao

    etiqueta.textContent =
        situacao.charAt(0).toUpperCase() + situacao.slice(1)

    const acoes = document.createElement("div")
    acoes.className = "acoes-registro"

    const detalhes = document.createElement("a")
    detalhes.href = "detalhes.html?id=" + pertence.id
    detalhes.textContent = "Ver detalhes"

    acoes.append(detalhes)

    if (situacao !== "devolvido") {

        const botao = document.createElement("button")
        botao.type = "button"

        const novoStatus = situacao === "perdido"
            ? "encontrado"
            : "devolvido"

        botao.textContent = situacao === "perdido"
            ? "Confirmar localização"
            : "Confirmar devolução"

        botao.addEventListener("click", function() {
            atualizarSituacao(pertence.id, novoStatus, botao)
        })

        acoes.append(botao)

        const botaoExcluir = document.createElement("button")
        botaoExcluir.type = "button"
        botaoExcluir.textContent = "Excluir"

        botaoExcluir.addEventListener("click", function() {
            excluirPertence(pertence.id, botaoExcluir)
        })

        acoes.append(botaoExcluir)
    }

    card.append(
        nome,
        categoria,
        descricao,
        local,
        data,
        etiqueta,
        acoes
    )

    return card
}

function exibirPertences() {

    const pesquisa = busca.value.toLowerCase().trim()
    const situacao = filtro.value

    const resultado = pertences.filter(function(pertence) {

        const nomeCorreto =
            pertence.nome.toLowerCase().includes(pesquisa)

        const situacaoCorreta =
            situacao === "todos" ||
            identificarSituacao(pertence) === situacao

        return nomeCorreto && situacaoCorreta
    })

    lista.innerHTML = ""

    if (resultado.length === 0) {
        lista.textContent = "Nenhum registro encontrado."
        return
    }

    for (const pertence of resultado) {
        lista.append(criarRegistro(pertence))
    }
}

async function atualizarSituacao(id, status, botao) {

    if (!usuario || usuario.tipo !== "funcionario") {
        return
    }

    if (!confirm("Confirma marcar o pertence como " + status + "?")) {
        return
    }

    botao.disabled = true

    try {

        const resposta = await fetch("/pertences/" + id, {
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

        alert(resultado.mensagem)

        await carregarPertences()

    } catch (erro) {
        alert("Não foi possível atualizar a situação.")
        console.log(erro)

    } finally {
        botao.disabled = false
    }
}

if (!usuario || usuario.tipo !== "funcionario") {

    window.location.replace("login-funcionario.html")

} else {

    document.querySelector("#nome-funcionario").textContent =
        usuario.nome

    document.querySelector("#matricula").textContent =
        usuario.matricula

    if (usuario.foto) {

        const imagem = document.createElement("img")

        imagem.src = usuario.foto
        imagem.alt = "Foto do funcionário"
        imagem.className = "foto-placeholder"
        imagem.style.objectFit = "cover"

        document.querySelector(".foto-placeholder")
            .replaceWith(imagem)
    }

    busca.addEventListener("input", exibirPertences)
    filtro.addEventListener("change", exibirPertences)

    carregarPertences()
}


async function excluirPertence(id, botao) {

    if (!usuario || usuario.tipo !== "funcionario") {
        return
    }

    if (!confirm("Deseja excluir este registro permanentemente?")) {
        return
    }

    const senha = prompt("Confirme sua senha para excluir o registro:")

    if (!senha) {
        return
    }

    botao.disabled = true

    try {

        const resposta = await fetch("/pertences/" + id, {
            method: "DELETE",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                matricula: usuario.matricula,
                senha: senha
            })
        })

        const resultado = await resposta.json()

        alert(resultado.mensagem)

        if (resposta.ok) {
            await carregarPertences()
        }

    } catch (erro) {
        alert("Não foi possível excluir o registro.")
        console.log(erro)

    } finally {
        botao.disabled = false
    }
}
