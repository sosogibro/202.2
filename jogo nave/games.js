const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

// Elementos da tela
const scoreElement = document.getElementById("score");
const livesElement = document.getElementById("lives");
const wavesElement = document.getElementById("waves");
const highScoreElement = document.getElementById("highScore");
const playerNameElement = document.getElementById("playerName");

// ==========================
// NOME E RECORDE
// ==========================

let playerName = prompt("Digite seu nome para começar:");

if (!playerName || playerName.trim() === "") {
    playerName = "Piloto";
}

let highScore = Number(localStorage.getItem("galacticHighScore")) || 0;
let highScoreName = localStorage.getItem("galacticHighScoreName") || "---";

// Mostra o recorde salvo
if (highScoreElement) {
    highScoreElement.textContent = highScore;
}

if (playerNameElement) {
    playerNameElement.textContent = highScoreName;
}


// ==========================
// VARIÁVEIS DO JOGO
// ==========================

let score = 0;
let lives = 3;
let wave = 1;
let gameOver = false;
let paused = false;

const keys = {};
const bullets = [];
const enemies = [];
const clouds = [];

let shootTimer = 0;
let enemyTimer = 0;


// ==========================
// JOGADOR
// ==========================

const player = {
    x: canvas.width / 2,
    y: canvas.height - 90,
    speed: 7
};


// ==========================
// CRIAR NUVENS
// ==========================

for (let i = 0; i < 9; i++) {
    clouds.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        size: 25 + Math.random() * 45,
        speed: 0.4 + Math.random() * 0.8
    });
}


// ==========================
// CONTROLES
// ==========================

document.addEventListener("keydown", function (event) {

    const key = event.key.toLowerCase();
    keys[key] = true;

    if (
        event.key === " " ||
        event.key === "ArrowLeft" ||
        event.key === "ArrowRight"
    ) {
        event.preventDefault();
    }

    // Pausar
    if (key === "p" && !event.repeat && !gameOver) {
        paused = !paused;
    }

    // Reiniciar
    if (key === "r" && gameOver) {
        restartGame();
    }
});


document.addEventListener("keyup", function (event) {
    keys[event.key.toLowerCase()] = false;
});


// ==========================
// FUNDO - CÉU E NUVENS
// ==========================

function drawBackground() {

    // Gradiente do céu
    const sky = ctx.createLinearGradient(
        0,
        0,
        0,
        canvas.height
    );

    sky.addColorStop(0, "#176fb5");
    sky.addColorStop(0.5, "#54b8ed");
    sky.addColorStop(1, "#c7efff");

    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, canvas.width, canvas.height);


    // Desenhar nuvens
    for (const cloud of clouds) {

        ctx.fillStyle = "rgba(255, 255, 255, 0.65)";

        ctx.beginPath();

        ctx.arc(
            cloud.x,
            cloud.y,
            cloud.size * 0.45,
            0,
            Math.PI * 2
        );

        ctx.arc(
            cloud.x + cloud.size * 0.45,
            cloud.y - cloud.size * 0.15,
            cloud.size * 0.55,
            0,
            Math.PI * 2
        );

        ctx.arc(
            cloud.x + cloud.size * 0.9,
            cloud.y,
            cloud.size * 0.4,
            0,
            Math.PI * 2
        );

        ctx.fill();


        // Movimento
        cloud.y += cloud.speed;

        if (cloud.y > canvas.height + cloud.size) {
            cloud.y = -cloud.size;
            cloud.x = Math.random() * canvas.width;
        }
    }
}


// ==========================
// DESENHAR NAVE DO JOGADOR
// ==========================

function drawPlayer() {

    ctx.save();
    ctx.translate(player.x, player.y);


    // SOMBRA
    ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
    ctx.beginPath();
    ctx.ellipse(0, 52, 55, 10, 0, 0, Math.PI * 2);
    ctx.fill();


    // MOTORES
    ctx.shadowBlur = 18;
    ctx.shadowColor = "#00d9ff";
    ctx.fillStyle = "#00bfff";

    ctx.beginPath();
    ctx.moveTo(-17, 40);
    ctx.lineTo(-10, 65);
    ctx.lineTo(-3, 40);
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(17, 40);
    ctx.lineTo(10, 65);
    ctx.lineTo(3, 40);
    ctx.fill();

    ctx.shadowBlur = 0;


    // ASAS
    ctx.fillStyle = "#3d5668";

    ctx.beginPath();
    ctx.moveTo(-10, 0);
    ctx.lineTo(-70, 32);
    ctx.lineTo(-52, 48);
    ctx.lineTo(-15, 25);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(70, 32);
    ctx.lineTo(52, 48);
    ctx.lineTo(15, 25);
    ctx.closePath();
    ctx.fill();


    // CORPO
    const bodyGradient = ctx.createLinearGradient(
        0,
        -70,
        0,
        55
    );

    bodyGradient.addColorStop(0, "#edf5f8");
    bodyGradient.addColorStop(0.5, "#8fa4b1");
    bodyGradient.addColorStop(1, "#34444e");

    ctx.fillStyle = bodyGradient;

    ctx.beginPath();
    ctx.moveTo(0, -72);
    ctx.lineTo(21, 0);
    ctx.lineTo(18, 40);
    ctx.lineTo(8, 55);
    ctx.lineTo(-8, 55);
    ctx.lineTo(-18, 40);
    ctx.lineTo(-21, 0);
    ctx.closePath();
    ctx.fill();


    // CABINE
    const cabinGradient = ctx.createLinearGradient(
        0,
        -55,
        0,
        -5
    );

    cabinGradient.addColorStop(0, "#d5f7ff");
    cabinGradient.addColorStop(1, "#14506b");

    ctx.fillStyle = cabinGradient;

    ctx.beginPath();
    ctx.moveTo(0, -55);
    ctx.lineTo(11, -10);
    ctx.lineTo(-11, -10);
    ctx.closePath();
    ctx.fill();


    // DETALHES DAS ASAS
    ctx.strokeStyle = "#a9bdc7";
    ctx.lineWidth = 2;

    ctx.beginPath();
    ctx.moveTo(-60, 34);
    ctx.lineTo(-20, 14);

    ctx.moveTo(60, 34);
    ctx.lineTo(20, 14);

    ctx.stroke();


    // CONTORNO
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
}


// ==========================
// MOVIMENTAR JOGADOR
// ==========================

function updatePlayer() {

    if (keys["a"] || keys["arrowleft"]) {
        player.x -= player.speed;
    }

    if (keys["d"] || keys["arrowright"]) {
        player.x += player.speed;
    }

    // Limites
    player.x = Math.max(
        75,
        Math.min(canvas.width - 75, player.x)
    );


    // Atirar
    if (keys[" "] && shootTimer <= 0) {

        bullets.push(
            {
                x: player.x - 30,
                y: player.y - 20
            },
            {
                x: player.x,
                y: player.y - 65
            },
            {
                x: player.x + 30,
                y: player.y - 20
            }
        );

        shootTimer = 12;
    }

    if (shootTimer > 0) {
        shootTimer--;
    }
}


// ==========================
// DESENHAR TIROS
// ==========================

function updateBullets() {

    for (let i = bullets.length - 1; i >= 0; i--) {

        const bullet = bullets[i];

        bullet.y -= 11;

        // Brilho
        ctx.shadowBlur = 16;
        ctx.shadowColor = "#ff9900";

        // Parte externa
        ctx.fillStyle = "#ff9900";
        ctx.beginPath();
        ctx.ellipse(
            bullet.x,
            bullet.y,
            6,
            20,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        // Parte branca
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.ellipse(
            bullet.x,
            bullet.y,
            2,
            14,
            0,
            0,
            Math.PI * 2
        );
        ctx.fill();

        ctx.shadowBlur = 0;


        if (bullet.y < -30) {
            bullets.splice(i, 1);
        }
    }
}


// ==========================
// CRIAR INIMIGOS
// ==========================

function createEnemy() {

    enemies.push({
        x: 55 + Math.random() * (canvas.width - 110),
        y: -70,
        speed: 2 + wave * 0.25,
        type: Math.floor(Math.random() * 2)
    });
}


// ==========================
// DESENHAR INIMIGOS
// ==========================

function drawEnemy(enemy) {

    ctx.save();
    ctx.translate(enemy.x, enemy.y);


    // TIPO 1 - NAVE VERMELHA
    if (enemy.type === 0) {

        // Asas
        ctx.fillStyle = "#722e35";

        ctx.beginPath();
        ctx.moveTo(-8, -3);
        ctx.lineTo(-45, 28);
        ctx.lineTo(-25, 32);
        ctx.lineTo(-8, 12);
        ctx.closePath();
        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(8, -3);
        ctx.lineTo(45, 28);
        ctx.lineTo(25, 32);
        ctx.lineTo(8, 12);
        ctx.closePath();
        ctx.fill();


        // Corpo
        ctx.fillStyle = "#b8bcc4";

        ctx.beginPath();
        ctx.moveTo(0, -42);
        ctx.lineTo(15, 25);
        ctx.lineTo(-15, 25);
        ctx.closePath();
        ctx.fill();


        // Cabine
        ctx.fillStyle = "#ff4d4d";

        ctx.beginPath();
        ctx.moveTo(0, -22);
        ctx.lineTo(7, 2);
        ctx.lineTo(-7, 2);
        ctx.closePath();
        ctx.fill();
    }


    // TIPO 2 - NAVE AZUL
    else {

        // Corpo externo
        ctx.fillStyle = "#243e65";

        ctx.beginPath();
        ctx.moveTo(0, -40);
        ctx.lineTo(43, 22);
        ctx.lineTo(17, 28);
        ctx.lineTo(0, 48);
        ctx.lineTo(-17, 28);
        ctx.lineTo(-43, 22);
        ctx.closePath();
        ctx.fill();


        // Centro
        ctx.fillStyle = "#b7cad8";

        ctx.beginPath();
        ctx.moveTo(0, -28);
        ctx.lineTo(9, 25);
        ctx.lineTo(-9, 25);
        ctx.closePath();
        ctx.fill();


        // Luz
        ctx.shadowBlur = 10;
        ctx.shadowColor = "#ffb000";
        ctx.fillStyle = "#ffb000";

        ctx.beginPath();
        ctx.arc(0, -5, 6, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
    }


    // Contorno
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
}


// ==========================
// ATUALIZAR INIMIGOS
// ==========================

function updateEnemies() {

    enemyTimer++;

    const spawnTime = Math.max(
        35,
        75 - wave * 5
    );

    if (enemyTimer >= spawnTime) {
        createEnemy();
        enemyTimer = 0;
    }


    for (let i = enemies.length - 1; i >= 0; i--) {

        const enemy = enemies[i];

        enemy.y += enemy.speed;

        drawEnemy(enemy);


        // Se passou da tela
        if (enemy.y > canvas.height + 70) {

            enemies.splice(i, 1);

            lives--;

            if (lives <= 0) {
                gameOver = true;
                saveHighScore();
            }

            updateHUD();
        }
    }
}


// ==========================
// COLISÕES
// ==========================

function checkCollisions() {

    // Tiro acertando inimigo
    for (let i = bullets.length - 1; i >= 0; i--) {

        for (let j = enemies.length - 1; j >= 0; j--) {

            const bullet = bullets[i];
            const enemy = enemies[j];

            const distance = Math.hypot(
                bullet.x - enemy.x,
                bullet.y - enemy.y
            );

            if (distance < 38) {

                bullets.splice(i, 1);
                enemies.splice(j, 1);

                score += 10;
                wave = Math.floor(score / 100) + 1;

                updateHUD();

                break;
            }
        }
    }


    // Inimigo batendo no jogador
    for (let i = enemies.length - 1; i >= 0; i--) {

        const enemy = enemies[i];

        const distance = Math.hypot(
            enemy.x - player.x,
            enemy.y - player.y
        );

        if (distance < 50) {

            enemies.splice(i, 1);
            lives--;

            updateHUD();

            if (lives <= 0) {
                gameOver = true;
                saveHighScore();
            }
        }
    }
}


// ==========================
// PLACAR E RECORDE
// ==========================

function updateHUD() {

    scoreElement.textContent = score;
    livesElement.textContent = lives;
    wavesElement.textContent = wave;

    saveHighScore();
}


function saveHighScore() {

    if (score > highScore) {

        highScore = score;
        highScoreName = playerName;

        localStorage.setItem(
            "galacticHighScore",
            highScore
        );

        localStorage.setItem(
            "galacticHighScoreName",
            highScoreName
        );

        if (highScoreElement) {
            highScoreElement.textContent = highScore;
        }

        if (playerNameElement) {
            playerNameElement.textContent = highScoreName;
        }
    }
}


// ==========================
// GAME OVER
// ==========================

function drawGameOver() {

    ctx.fillStyle = "rgba(0, 0, 0, 0.65)";
    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );

    ctx.textAlign = "center";


    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 42px Arial";

    ctx.fillText(
        "GAME OVER",
        canvas.width / 2,
        canvas.height / 2 - 60
    );


    ctx.fillStyle = "#ffe000";
    ctx.font = "bold 24px Arial";

    ctx.fillText(
        playerName,
        canvas.width / 2,
        canvas.height / 2 - 15
    );


    ctx.fillStyle = "#ffffff";
    ctx.font = "20px Arial";

    ctx.fillText(
        "Pontuação: " + score,
        canvas.width / 2,
        canvas.height / 2 + 25
    );


    ctx.font = "17px Arial";

    ctx.fillText(
        "Pressione R para jogar novamente",
        canvas.width / 2,
        canvas.height / 2 + 70
    );
}


// ==========================
// PAUSA
// ==========================

function drawPause() {

    ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "white";
    ctx.font = "bold 36px Arial";
    ctx.textAlign = "center";

    ctx.fillText(
        "PAUSADO",
        canvas.width / 2,
        canvas.height / 2
    );
}


// ==========================
// REINICIAR
// ==========================

function restartGame() {

    score = 0;
    lives = 3;
    wave = 1;
    gameOver = false;

    bullets.length = 0;
    enemies.length = 0;

    player.x = canvas.width / 2;

    updateHUD();
}


// ==========================
// LOOP PRINCIPAL
// ==========================

function gameLoop() {

    drawBackground();

    if (!gameOver && !paused) {

        updatePlayer();
        updateBullets();
        updateEnemies();
        checkCollisions();

        drawPlayer();
    }

    else {

        // Mantém os objetos visíveis
        for (const enemy of enemies) {
            drawEnemy(enemy);
        }

        for (const bullet of bullets) {
            ctx.fillStyle = "#ff9900";
            ctx.fillRect(
                bullet.x - 4,
                bullet.y,
                8,
                22
            );
        }

        drawPlayer();

        if (paused) {
            drawPause();
        }

        if (gameOver) {
            drawGameOver();
        }
    }

    requestAnimationFrame(gameLoop);
}


// INICIAR O JOGO
updateHUD();
gameLoop();