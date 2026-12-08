const formulario = document.querySelector("#form-registro")

formulario.addEventListener("submit", cadastraAchado)

async function cadastraAchado(evento) {

    evento.preventDefault()

    if (!usuario) {
        window.location.href = "index.html"
        return
    }

    const arquivo = document.querySelector("#imagem").files[0]

    if (!arquivo) {
        alert("Selecione uma foto do pertence")
        return
    }

    const formatos = ["image/jpeg", "image/png", "image/webp"]

    if (!formatos.includes(arquivo.type)) {
        alert("Selecione uma imagem JPG, PNG ou WebP")
        return
    }

    if (arquivo.size > 2 * 1024 * 1024) {
        alert("A imagem deve possuir no máximo 2 MB")
        return
    }

    const pertence = {
        nome: document.querySelector("#nome-objeto").value.trim(),
        categoria: document.querySelector("#categoria").value,
        descricao: document.querySelector("#descricao").value.trim(),
        data: document.querySelector("#data-perda").value,
        local: document.querySelector("#local-perda").value.trim(),
        tipo: "encontrado",
        usuario_id: usuario.id
    }

    const botao = formulario.querySelector("button")

    botao.disabled = true

    try {

        pertence.imagem = await converterImagem(arquivo)


        const resposta = await fetch("/pertences", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(pertence)
        })

        const resultado = await resposta.json()

        if (!resposta.ok) {
            alert(resultado.mensagem)
            return
        }

        window.location.href = "achado-registrado.html"

    } catch (erro) {

        alert("Não foi possível registrar o pertence")

        console.log(erro)

    } finally {

        botao.disabled = false
    }
}


function converterImagem(arquivo) {
    return new Promise(function(resolve, reject) {

        const leitor = new FileReader()

        leitor.onload = function() {
            resolve(leitor.result)
        }

        leitor.onerror = reject

        leitor.readAsDataURL(arquivo)
    })
}
