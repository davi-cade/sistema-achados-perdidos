
// Recuperando os dados do usuário armazenados no navegador
const usuario = JSON.parse(localStorage.getItem("usuario"))

// Verificando se existe um usuário logado
if (!usuario) {

    // Redirecionando para a tela de login
    window.location.replace("index.html")

}

// Obtendo todos os links que possuem a classe sair
const botoes_sair = document.querySelectorAll(".sair")

// Adicionando a função de sair em cada link
for (const botao of botoes_sair) {
    botao.addEventListener("click", sair)
}

// Função responsável por sair do sistema
function sair(evento) {

    // Impede o comportamento padrão do link
    evento.preventDefault()

    // Remove os dados do usuário armazenados no navegador
    localStorage.removeItem("usuario")

    // Redireciona para a tela de login
    window.location.replace("index.html")

}
