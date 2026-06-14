$("#fundo").addClass("inicio");

function start () {

    $("#fundo").removeClass("inicio").addClass("jogo");
    $("#inicio").hide();

    $("#fundo").append("<div id='canarinho'></div>");
    $("#fundo").append("<div id='argentina'></div>");
    $("#fundo").append("<div id='trofeu58' class='trofeu'></div>");
    $("#fundo").append("<div id='trofeu62' class='trofeu'></div>");
    $("#fundo").append("<div id='trofeu70' class='trofeu'></div>");
    $("#fundo").append("<div id='trofeu94' class='trofeu'></div>");
    $("#fundo").append("<div id='trofeu02' class='trofeu'></div>");

    $("#placar").show();
    $("#energia").show();

    var somVida = new Audio("sons/vida.mp3");
    var somTrofeu = new Audio("sons/trofeu.mp3");
    var somGameOver = new Audio("sons/fim.mp3");

    var jogo = {};
    var trofeusColetados = [];

    var jogoPausado = false;
    var jogoEncerrado = false;

    var velocidadeArgentina = 4;
    var energia = 5;
    var podeTomarDano = true;

    var TECLA = { LEFT:37, UP:38, RIGHT:39, DOWN:40 };

    jogo.pressionou = [];

    $(document).keydown(e => jogo.pressionou[e.which] = true);
    $(document).keyup(e => jogo.pressionou[e.which] = false);

    jogo.timer = setInterval(loop, 30);

    atualizaEnergia();

    function loop(){

        if(jogoPausado || jogoEncerrado) return;

        moveCanarinho();
        moveArgentina();
        verificaTrofeus();
        verificaColisaoArgentina();
        verificaFimDeJogo();
    }

    function moveCanarinho(){

        let el = $("#canarinho");

        if(jogo.pressionou[TECLA.LEFT]){
            let x = parseInt(el.css("left"));
            el.css("left", Math.max(45, x - 10));
        }

        if(jogo.pressionou[TECLA.RIGHT]){
            let x = parseInt(el.css("left"));
            el.css("left", Math.min(790, x + 10));
        }

        if(jogo.pressionou[TECLA.UP]){
            let y = parseInt(el.css("top"));
            el.css("top", Math.max(75, y - 10));
        }

        if(jogo.pressionou[TECLA.DOWN]){
            let y = parseInt(el.css("top"));
            el.css("top", Math.min(325, y + 10));
        }
    }

    function moveArgentina(){

        let a = $("#argentina");

        let ax = parseInt(a.css("left"));
        let ay = parseInt(a.css("top"));

        let cx = parseInt($("#canarinho").css("left"));
        let cy = parseInt($("#canarinho").css("top"));

        if(ax > cx) ax -= velocidadeArgentina;
        if(ax < cx) ax += velocidadeArgentina;
        if(ay > cy) ay -= velocidadeArgentina;
        if(ay < cy) ay += velocidadeArgentina;

        a.css("left", ax);
        a.css("top", ay);
    }

    function verificaTrofeus(){

        verificaTrofeu("#trofeu58","trofeu_58");
        verificaTrofeu("#trofeu62","trofeu_62");
        verificaTrofeu("#trofeu70","trofeu_70");
        verificaTrofeu("#trofeu94","trofeu_94");
        verificaTrofeu("#trofeu02","trofeu_02");
    }

    function verificaTrofeu(id, img){

        if(!$(id).length) return;

        let c = $("#canarinho").offset();
        let t = $(id).offset();

        if(
            c.left < t.left + 60 &&
            c.left + 80 > t.left &&
            c.top < t.top + 60 &&
            c.top + 80 > t.top
        ){
            $(id).remove();

            trofeusColetados.push(img);

            atualizaPlacar();

            somTrofeu.currentTime = 0;
            somTrofeu.play();

            mostrarPopup(() => {
                if(trofeusColetados.length >= 5){
                    mostrarGameOver(true); // vitória
                }
            });
        }
    }

    function atualizaPlacar(){

        let nome = trofeusColetados[trofeusColetados.length - 1];

        let img = $("<img class='trofeuIcone' src='imgs/" + nome + ".png'>");

        $("#placarItens").append(img);
        img.css("animation", "brilhoTrofueu 0.6s ease");
    }

    function atualizaEnergia(){
        $("#energia").html("<div class='energiaInner'></div>");

        for(let i = 0; i < energia; i++){
            $(".energiaInner").append("<span class='estrela'></span>");
        }

        // ✨ animação da estrela perdida
        let estrelaAnimada = $("<span class='estrela'></span>");

        $(".energiaInner").append(estrelaAnimada);

        estrelaAnimada.css("animation", "estrelaPerdendo 0.4s ease forwards");

        setTimeout(function(){
            estrelaAnimada.remove();
        }, 400);
    }

    function verificaColisaoArgentina(){

        let c = $("#canarinho").offset();
        let a = $("#argentina").offset();

        if(
            c.left < a.left + 60 &&
            c.left + 80 > a.left &&
            c.top < a.top + 60 &&
            c.top + 80 > a.top
        ){

            if(podeTomarDano && energia > 0){

                energia--;
                atualizaEnergia();

                somVida.currentTime = 0;
                somVida.play();

                podeTomarDano = false;

                setTimeout(()=> podeTomarDano = true, 1000);
            }
        }
    }

    function verificaFimDeJogo(){

        if(jogoEncerrado) return;

        if(energia <= 0){
            mostrarGameOver(false);
        }
    }

    function mostrarPopup(callback){

        jogoPausado = true;

        let popup = $("<div id='popupTrofeu'></div>");
        $("#fundo").append(popup);

        popup.fadeIn(200);

        let duracao = (somTrofeu.duration || 1.5) * 1000;

        setTimeout(() => {
            popup.fadeOut(300, function(){
                popup.remove();
                jogoPausado = false;

                if(callback) callback();
            });
        }, duracao);
    }

    function mostrarGameOver(vitoria){

        if(jogoEncerrado) return;

        jogoEncerrado = true;
        jogoPausado = true;

        somGameOver.currentTime = 0;
        somGameOver.play();

        let texto = vitoria ? "VOCÊ VENCEU!" : "GAME OVER";

        let tela = $(`
            <div id="telaGameOver">
                <div class="boxGameOver">
                    <h1>${texto}</h1>
                    <button id="btnReiniciar">Voltar ao início</button>
                </div>
            </div>
        `);

        $("#fundo").append(tela);

        $("#btnReiniciar").click(() => location.reload());
    }

}