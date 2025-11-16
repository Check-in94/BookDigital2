// ===================================
// 🌙 Alternar Modo Escuro (com persistência)
// ===================================
const btnModoEscuro = document.getElementById("modoEscuroBtn");

// CHAVE CORRIGIDA: usa "modoCasamento"
function aplicarModoSalvo() {
    const modoSalvo = localStorage.getItem("modoCasamento"); 
    
    if (modoSalvo === "dark") {
        document.body.classList.add("dark");
        if (btnModoEscuro) {
            btnModoEscuro.textContent = "☀️ Modo Claro";
        }
    } else {
        document.body.classList.remove("dark");
        if (btnModoEscuro) {
            btnModoEscuro.textContent = "🌙 Modo Escuro";
        }
    }
}

if (btnModoEscuro) {
    btnModoEscuro.addEventListener("click", () => {
        document.body.classList.toggle("dark");
        const isDark = document.body.classList.contains("dark");
        
        btnModoEscuro.textContent = isDark ? "☀️ Modo Claro" : "🌙 Modo Escuro";
        // CHAVE CORRIGIDA: salva com "modoCasamento"
        localStorage.setItem("modoCasamento", isDark ? "dark" : "light"); 
    });
}

// ===================================
// ▲ Botão Voltar ao Topo
// ===================================
const backToTopBtn = document.getElementById("backToTop");

function configurarScroll() {
    if (!backToTopBtn) return;

    window.addEventListener("scroll", () => {
        if (window.scrollY > 300) {
            backToTopBtn.style.display = "block";
        } else {
            backToTopBtn.style.display = "none";
        }
    });

    backToTopBtn.addEventListener("click", () => {
        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    });
}

// ===================================
// 🖼️ Lightbox (Visualização de Imagem)
// ===================================
function configurarLightbox() {
    // Seleciona todas as imagens dentro dos itens da galeria
    const galeriaImagens = document.querySelectorAll('.galeria-fotos .foto-item img');
    const lightbox = document.getElementById('photoLightbox');
    const lightboxImage = document.getElementById('lightboxImage');

    if (!lightbox || !lightboxImage || galeriaImagens.length === 0) {
        return; 
    }

    // 1. Abre o Lightbox ao clicar na imagem
    galeriaImagens.forEach(image => {
        image.addEventListener('click', () => {
            const imagemSource = image.getAttribute('src');
            
            lightboxImage.setAttribute('src', imagemSource);
            lightbox.classList.add('open');
            // Adiciona classe para impedir rolagem
            document.body.classList.add('no-scroll'); 
        });
    });

    // 2. Fecha o Lightbox ao clicar no overlay ou na imagem grande
    lightbox.addEventListener('click', (e) => {
        // Fech a se o clique for no container (#photoLightbox) OU na imagem grande (#lightboxImage)
        if (e.target.id === 'photoLightbox' || e.target.id === 'lightboxImage') {
            lightbox.classList.remove('open');
            document.body.classList.remove('no-scroll');
            lightboxImage.setAttribute('src', ''); 
        }
    });

    // 3. Fechas o Lightbox ao pressionar a tecla ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('open')) {
            lightbox.classList.remove('open');
            document.body.classList.remove('no-scroll');
            lightboxImage.setAttribute('src', '');
        }
    });
}


// ===================================
// 🏷️ Filtros da Galeria
// ===================================
function configurarFiltros() {
    const botoesFiltro = document.querySelectorAll('.filtros-galeria .filtro-btn');
    const itensGaleria = document.querySelectorAll('.galeria-fotos .foto-item');

    botoesFiltro.forEach(botao => {
        botao.addEventListener('click', () => {
            // Remove 'active' de todos os botões e adiciona ao clicado
            botoesFiltro.forEach(btn => btn.classList.remove('active'));
            botao.classList.add('active');

            const categoria = botao.getAttribute('data-categoria');

            itensGaleria.forEach(item => {
                const categoriaItem = item.getAttribute('data-categoria');
                
                // Mostra todos os itens se o filtro for 'todos'
                if (categoria === 'todos' || categoria === categoriaItem) {
                    item.style.display = 'block'; 
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
}


// ===================================
// 💬 Comentários (Armazenamento Local)
// ===================================
const CHAVE_STORAGE_COMENTARIOS = 'casamento_comentarios';

/**
 * Remove um comentário com base no índice no array.
 * @param {number} index - O índice do comentário a ser removido no array do localStorage (antes de ser revertido).
 */
function removerComentario(index) {
    let comentarios = JSON.parse(localStorage.getItem(CHAVE_STORAGE_COMENTARIOS)) || [];
    
    // Confirmação simples
    if (!confirm("Tem certeza que deseja remover este recado?")) {
        return;
    }
    
    // Remove 1 elemento na posição 'index'
    comentarios.splice(index, 1); 
    
    // Salva o array atualizado
    localStorage.setItem(CHAVE_STORAGE_COMENTARIOS, JSON.stringify(comentarios));

    // Recarrega a lista
    carregarComentarios();
    
    // Exibe feedback
    const feedbackPopup = document.getElementById('feedbackPopup');
    if (feedbackPopup) {
        feedbackPopup.textContent = "Recado removido com sucesso! 🗑️";
        feedbackPopup.classList.add('show', 'error'); // Usando 'error' para cor de remoção
        setTimeout(() => feedbackPopup.classList.remove('show', 'error'), 3000);
    }
}


function carregarComentarios() {
    const listaComentarios = document.getElementById('listaComentarios');
    if (!listaComentarios) return;

    // Carrega o array original
    const comentariosOriginais = JSON.parse(localStorage.getItem(CHAVE_STORAGE_COMENTARIOS)) || [];
    
    // Cria uma cópia e reverte para mostrar os mais novos primeiro
    const comentariosExibicao = [...comentariosOriginais].reverse();
    
    listaComentarios.innerHTML = ''; 

    if (comentariosExibicao.length === 0) {
        listaComentarios.innerHTML = '<p class="no-comments">Ninguém deixou um recado ainda! Seja o primeiro(a) a felicitar os noivos. 💖</p>';
        return;
    }
    
    // Mapeia o array revertido, mas precisa do índice do array ORIGINAL para remover corretamente.
    comentariosExibicao.forEach((c, indexRevertido) => {
        // Calcula o índice original: 
        // Se o array original tem N elementos, e o invertido tem índice I (0 a N-1), 
        // o índice original é (N - 1) - I.
        const indiceOriginal = comentariosOriginais.length - 1 - indexRevertido;

        const div = document.createElement('div');
        div.classList.add('comentario-item');
        div.innerHTML = `
            <strong>${c.nome}</strong> 
            <small>em ${c.data}</small>
            <p>${c.texto.replace(/\n/g, '<br>')}</p>
            <button class="remover-btn" data-index="${indiceOriginal}">🗑️</button>
        `;
        
        // Adiciona o event listener para a remoção no botão
        const btnRemover = div.querySelector('.remover-btn');
        btnRemover.addEventListener('click', () => removerComentario(indiceOriginal));
        
        listaComentarios.appendChild(div);
    });
}

function configurarFormularioComentarios() {
    const form = document.getElementById('formComentario');
    if (!form) return;

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const nome = document.getElementById('nome').value.trim();
        const texto = document.getElementById('comentarioTexto').value.trim();
        const feedbackPopup = document.getElementById('feedbackPopup');

        if (nome === '' || texto === '') {
            if (feedbackPopup) {
                feedbackPopup.textContent = "Por favor, preencha todos os campos.";
                feedbackPopup.classList.add('show', 'error');
                setTimeout(() => feedbackPopup.classList.remove('show', 'error'), 3000);
            }
            return;
        }

        const novoComentario = {
            nome: nome,
            texto: texto,
            data: new Date().toLocaleDateString('pt-BR', {
                year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
            })
        };

        let comentarios = JSON.parse(localStorage.getItem(CHAVE_STORAGE_COMENTARIOS)) || [];
        comentarios.push(novoComentario);
        localStorage.setItem(CHAVE_STORAGE_COMENTARIOS, JSON.stringify(comentarios));

        carregarComentarios(); // Recarrega e exibe a lista

        form.reset();
        
        // Exibe feedback
        if (feedbackPopup) {
            feedbackPopup.textContent = "Recado enviado com sucesso! 💖";
            feedbackPopup.classList.add('show', 'success');
            setTimeout(() => feedbackPopup.classList.remove('show', 'success'), 3000);
        }
    });
}


// ===================================
// 🎶 Playlist Simples (Tocar as duas músicas em sequência)
// ===================================
function configurarPlaylist() {
    const musicPlayer = document.getElementById('musicPlayer');
    const playlistData = document.getElementById('playlistData');

    if (!musicPlayer || !playlistData) {
        console.warn("Elemento 'musicPlayer' ou 'playlistData' não encontrado.");
        return;
    }

    // Lista de músicas baseada nos data-attributes do index.html
    const playlistUrls = [
        playlistData.getAttribute('data-musica-1'), // audio/nossa_musica.mp3
        playlistData.getAttribute('data-musica-2')  // audio/musica_fundo.mp3
    ];

    let currentSongIndex = 0;

    // Função para trocar a source e tocar a próxima música da lista
    function playNextSong() {
        // Avança para a próxima música (ou volta para 0 se chegou ao fim)
        currentSongIndex = (currentSongIndex + 1) % playlistUrls.length;
        const nextSongUrl = playlistUrls[currentSongIndex];

        // 1. Remove as sources antigas (se houver)
        while (musicPlayer.firstChild) {
            musicPlayer.removeChild(musicPlayer.firstChild);
        }

        // 2. Cria e adiciona a nova source
        const newSource = document.createElement('source');
        newSource.src = nextSongUrl;
        newSource.type = 'audio/mpeg'; 
        musicPlayer.appendChild(newSource);
        
        // 3. Recarrega o player e inicia a reprodução
        musicPlayer.load();
        musicPlayer.play();
    }
    
    // Ouve o evento 'ended' para trocar a música
    musicPlayer.addEventListener('ended', playNextSong);
    
    // Inicia o player com a primeira música (se o navegador permitir autoplay)
    // musicPlayer.play().catch(error => {
    //     console.log("Autoplay impedido. O usuário precisa interagir com a página.");
    // });
}

// ===================================
// ✨ Efeito de Rastro de Cursor (Brilhos Dourados)
// ===================================
document.addEventListener('mousemove', (e) => {
    // 1. Cria o elemento <span>
    const sparkle = document.createElement('span');
    sparkle.classList.add('cursor-trail-sparkle'); 
    sparkle.innerHTML = '✨'; 

    // 2. Define a posição
    sparkle.style.left = e.clientX + 'px';
    sparkle.style.top = e.clientY + 'px';

    // 3. Adiciona ao corpo do documento
    document.body.appendChild(sparkle);

    // 4. Remove o elemento após a animação (1000ms = 1 segundo)
    setTimeout(() => {
        sparkle.remove();
    }, 1000); 
});


// ===================================
// 🚀 Inicialização
// ===================================
document.addEventListener("DOMContentLoaded", () => {
    aplicarModoSalvo();
    configurarScroll();
    configurarFiltros(); 
    configurarLightbox(); 
    configurarFormularioComentarios();
    carregarComentarios();
    configurarPlaylist(); // NOVO: Chama a função da playlist
});