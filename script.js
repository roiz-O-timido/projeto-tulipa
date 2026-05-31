const listaTulipas = [
    { id: 1, nome: "Tulipa Rosa (Comum)", chance: 0.50, corHex: "#ffb6c1", rgb: false, classeCSS: "cor-comum"},
    { id: 2, nome: "Tulipa Vermelha (Rara)", chance: 0.30, corHex: "#e63946", rgb: false, classeCSS: "cor-rara" },
    { id: 3, nome: "Tulipa Roxa (Épica)", chance: 0.14, corHex: "#8338ec", rgb: false, classeCSS: "cor-epica"},
    { id: 4, nome: "Tulipa Dourada (Lendária)", chance: 0.05, corHex: "#ffb703", rgb: false, classeCSS: "cor-lendaria" },
    { id: 5, nome: "Tulipa Cósmica (MÍTICA)", chance: 0.01, corHex: "transparent", rgb: true, classeCSS: "cor-mitica"}
];

function sortearTulipa() {
    const numeroSorteado = Math.random();
    let somaChances = 0;
    for (let tulipa of listaTulipas) {
        somaChances += tulipa.chance;
        if (numeroSorteado <= somaChances) return tulipa;
    }
    return listaTulipas[0];
}

const tulipaSorteada = sortearTulipa();
let chuvaAconteceu = false;

window.onload = function() {
    atualizarJardim();

    const divFlorBg = document.getElementById('flor-revelada');
    const txtStatusFlor = document.getElementById('status-flor');
    if (txtStatusFlor) txtStatusFlor.textContent = "";

    if (divFlorBg) {
        if (tulipaSorteada.rgb === true) {
            divFlorBg.classList.add('efeito-rgb');
        } else {
            divFlorBg.style.backgroundColor = tulipaSorteada.corHex;
        }
    }

    const canvas = document.getElementById('canvas-raspadinha');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        canvas.width = 260;
        canvas.height = 260;
        ctx.fillStyle = '#c0c0c0';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.globalCompositeOperation = 'destination-out';

       function raspar(e) {
            if (divFlorBg) {
                divFlorBg.classList.add('visivel');
                const timer = document.querySelector('.secao-timer');
                const carrossel = document.querySelector('.secao-carrossel');
                const blocoJardim = document.getElementById('bloco-jardim'); // Pega o jardim
                
                if (timer) timer.classList.add('revelado');
                if (carrossel) carrossel.classList.add('revelado');
                if (blocoJardim) blocoJardim.classList.add('revelado'); // Revela o jardim
            }

            if (txtStatusFlor) {
                txtStatusFlor.textContent = tulipaSorteada.nome;
                txtStatusFlor.className = 'status-texto ' + tulipaSorteada.classeCSS + ' revelado';
            }

            const rect = canvas.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            const x = clientX - rect.left;
            const y = clientY - rect.top;

            ctx.beginPath();
            ctx.arc(x, y, 30, 0, Math.PI * 2);
            ctx.fill();

            checarFimRaspadinha(ctx, canvas);
        }
        canvas.addEventListener('mousemove', (e) => { if(e.buttons) raspar(e) });
        canvas.addEventListener('touchmove', (e) => { raspar(e); e.preventDefault(); }, { passive: false });
    }

    iniciarContador();
    iniciarCarrossel();
};

function atualizarJardim() {
    const jardimContainer = document.getElementById('jardim-conquistas');
    if (!jardimContainer) return;

    let totalVisitas = parseInt(localStorage.getItem('visitasJardim')) || 0;
    totalVisitas++;
    localStorage.setItem('visitasJardim', totalVisitas);

    jardimContainer.innerHTML = '';
    const tulipasParaMostrar = Math.min(totalVisitas, 50);

    for (let i = 0; i < tulipasParaMostrar; i++) {
        const tulipaDiv = document.createElement('div');
        tulipaDiv.className = 'tulipa-jardim';
        
        const tulipaVisual = listaTulipas[Math.floor(Math.random() * 4)];
        tulipaDiv.style.setProperty('--cor-flor-jardim', tulipaVisual.corHex);
        tulipaDiv.style.animationDelay = `${i * 0.1}s`;

        jardimContainer.appendChild(tulipaDiv);
    }
}

const styleJardim = document.createElement('style');
styleJardim.innerHTML = `
    .tulipa-jardim::before { background-color: var(--cor-flor-jardim) !important; }
`;
document.head.appendChild(styleJardim);

function checarFimRaspadinha(ctx, canvas) {
    if (chuvaAconteceu) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    let pixelsTransparentes = 0;

    for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] === 0) {
            pixelsTransparentes++;
        }
    }

    const totalPixels = canvas.width * canvas.height;
    const porcentagemRaspada = (pixelsTransparentes / totalPixels) * 100;

    if (porcentagemRaspada > 80) {
        chuvaAconteceu = true;
        iniciarChuvaPetalas();
    }
}

function iniciarChuvaPetalas() {
    const containerChuva = document.getElementById('chuva-petalas');
    if (!containerChuva) return;

    for (let i = 0; i < 50; i++) {
        const petala = document.createElement('div');
        petala.className = 'petala';

        const tamanho = Math.random() * 10 + 8;
        const posicaoX = Math.random() * 100;
        const atraso = Math.random() * 2;
        const duracao = Math.random() * 3 + 2;

        petala.style.width = `${tamanho}px`;
        petala.style.height = `${tamanho * 1.2}px`;
        petala.style.left = `${posicaoX}%`;
        petala.style.animationDelay = `${atraso}s`;
        petala.style.animationDuration = `${duracao}s`;

        if (tulipaSorteada.rgb) {
            const coresMicas = ["#ff0055", "#00ffff", "#ff00b7", "#ffb703"];
            petala.style.backgroundColor = coresMicas[Math.floor(Math.random() * coresMicas.length)];
        } else {
            petala.style.backgroundColor = tulipaSorteada.corHex;
        }

        containerChuva.appendChild(petala);

        setTimeout(() => {
            petala.remove();
        }, (atraso + duracao) * 1000);
    }
}

let modoAtual = 'namoro'; 
let emojiAtual = '❤️';

function iniciarContador() {
    const dataNamoro = new Date('2024-07-25T19:25:25'); 
    const displayNamoro = document.getElementById('relogio-namoro');

    function atualizar() {
        if (!displayNamoro) return;

        const agora = new Date();
        const difNamoro = agora - dataNamoro;
        const diasTotais = difNamoro / (1000 * 60 * 60 * 24);

        if (modoAtual === 'namoro') {
            const seg = Math.floor(difNamoro / 1000) % 60;
            const min = Math.floor(difNamoro / (1000 * 60)) % 60;
            const hor = Math.floor(difNamoro / (1000 * 60 * 60)) % 24;
            const dias = Math.floor(difNamoro / (1000 * 60 * 60 * 24));

            displayNamoro.innerHTML = `
                <span class="bloco-tempo"><strong>${dias}</strong> dias</span>, 
                <span class="bloco-tempo"><strong>${hor}</strong>h</span> 
                <span class="bloco-tempo"><strong>${min}</strong>m</span> 
                <span class="bloco-tempo"><strong>${seg}</strong>s</span>
            `;
        } 
        else if (modoAtual === 'lua') {
            const qtdLuasCheias = Math.floor(diasTotais / 29.53059);
            displayNamoro.innerHTML = `
                Juntos por <span class="bloco-tempo"><strong>${qtdLuasCheias}</strong> ciclos</span> de lua cheia 🌕
            `;
        } 
        else if (modoAtual === 'estacao') {
            const qtdEstacoes = Math.floor(diasTotais / 91.25);
            displayNamoro.innerHTML = `
                Passamos por <span class="bloco-tempo"><strong>${qtdEstacoes}</strong> estações</span> juntos 🍁
            `;
        }

        displayNamoro.querySelectorAll('.bloco-tempo').forEach(bloco => soltarParticula(bloco, emojiAtual));
    }

    function soltarParticula(blocoAlvo, emoji) {
        const particula = document.createElement('div');
        particula.className = 'coracao-fuga';
        particula.innerText = emoji;
        
        const variacaoX = Math.random() * 20 - 10; 
        particula.style.left = `calc(50% + ${variacaoX}px)`;
        
        blocoAlvo.appendChild(particula);
        
        setTimeout(() => { particula.remove(); }, 1500);
    }

    setInterval(atualizar, 1000);
    atualizar();
}

function mudarMarcoTempo(tipo) {
    const titulo = document.getElementById('titulo-timer');
    
    document.querySelectorAll('.btn-tempo').forEach(b => b.classList.remove('ativo'));
    
    const botaoAlvo = document.querySelector(`button[onclick="mudarMarcoTempo('${tipo}')"]`);
    if (botaoAlvo) {
        botaoAlvo.classList.add('ativo');
    }

    modoAtual = tipo;

    if (tipo === 'namoro') {
        emojiAtual = '❤️';
        if (titulo) titulo.textContent = 'Tempo de Namoro';
    } 
    else if (tipo === 'lua') {
        emojiAtual = '✨';
        if (titulo) titulo.textContent = 'Ciclos da Lua';
    } 
    else if (tipo === 'estacao') {
        emojiAtual = '🌸';
        if (titulo) titulo.textContent = 'Estações Vividas';
    }
}

function iniciarCarrossel() {
    const globo = document.getElementById('globo');
    if (!globo) return;
    
    let estaArrastando = false;
    let xInicial = 0;
    let rotacaoAtualY = 0; 
    let rotacaoAlvoY = 0;  

    function comecarArrasto(e) {
        estaArrastando = true;
        xInicial = e.touches ? e.touches[0].clientX : e.clientX;
        globo.style.transition = 'none'; 
    }

    function movendo(e) {
        if (!estaArrastando) return;

        const xAtual = e.touches ? e.touches[0].clientX : e.clientX;
        const diferencaX = xAtual - xInicial;

        rotacaoAlvoY = rotacaoAtualY + (diferencaX * 0.5);
        globo.style.transform = `rotateY(${rotacaoAlvoY}deg)`;
    }

    function pararArrasto() {
        if (!estaArrastando) return;
        estaArrastando = false;
        
        rotacaoAtualY = rotacaoAlvoY; 
        globo.style.transition = 'transform 0.3s ease-out'; 
    }

    if (globo.parentNode) {
        globo.parentNode.addEventListener('mousedown', comecarArrasto);
        globo.parentNode.addEventListener('touchstart', comecarArrasto);
    }
    
    window.addEventListener('mousemove', movendo);
    window.addEventListener('mouseup', pararArrasto);

    window.addEventListener('touchmove', (e) => {
        if (estaArrastando) {
            movendo(e);
            e.preventDefault(); 
        }
    }, { passive: false });
    window.addEventListener('touchend', pararArrasto);
}