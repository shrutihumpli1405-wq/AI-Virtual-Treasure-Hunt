
// =====================================
// THE LOST TREASURE OF ELDORIA
// =====================================

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const solvedCount = document.getElementById("solvedCount");
const treasureStatus = document.getElementById("treasureStatus");

const riddleModal = document.getElementById("riddleModal");
const victoryModal = document.getElementById("victoryModal");

const riddleQuestion = document.getElementById("riddleQuestion");
const answerInput = document.getElementById("answerInput");
const hintText = document.getElementById("hintText");
const feedback = document.getElementById("feedback");

// =====================================
// EXPLORER
// =====================================

const player = {
    x: 75,
    y: 75,
    speed: 3.5
};

// =====================================
// RIDDLES AND HINTS
// =====================================

const riddles = [
    {
        question: "I follow you everywhere, but disappear in darkness. What am I?",
        answers: ["shadow", "a shadow"],
        hint: "Look down when sunlight shines. You can see something following you."
    },
    {
        question: "I have a head and a tail, but no body. What am I?",
        answers: ["coin", "a coin"],
        hint: "You might find me in a king's treasure box."
    },
    {
        question: "I become shorter as I give light. What am I?",
        answers: ["candle", "a candle"],
        hint: "You may find me lighting the dark castle corridors."
    },
    {
        question: "I have hands but cannot clap. What am I?",
        answers: ["clock", "a clock"],
        hint: "You can find me on the wall. I tell you the time."
    },
    {
        question: "I am hidden, valuable, and guarded by the castle. What am I?",
        answers: ["treasure", "gold", "a treasure"],
        hint: "The thing you have been searching for throughout the castle!"
    }
];

// =====================================
// CHECKPOINTS AND TREASURE
// =====================================

const checkpoints = [
    { x: 210, y: 125 },
    { x: 445, y: 125 },
    { x: 700, y: 160 },
    { x: 230, y: 405 },
    { x: 650, y: 405 }
];

const treasure = {
    x: 820,
    y: 485
};

let solved = 0;
let activeRiddle = null;
let gameWon = false;

const keys = {};

// =====================================
// DRAW CASTLE
// =====================================

function drawCastle() {

    ctx.fillStyle = "#493323";
    ctx.fillRect(0, 0, 900, 560);

    // Floor tiles
    for (let x = 0; x < 900; x += 60) {
        for (let y = 0; y < 560; y += 60) {
            ctx.strokeStyle = "#65452e";
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, 60, 60);
        }
    }

    // Outer walls
    ctx.fillStyle = "#28180f";
    ctx.fillRect(0, 0, 900, 20);
    ctx.fillRect(0, 540, 900, 20);
    ctx.fillRect(0, 0, 20, 560);
    ctx.fillRect(880, 0, 20, 560);

    // Interior walls
    ctx.fillStyle = "#725037";

    ctx.fillRect(300, 20, 15, 250);
    ctx.fillRect(600, 20, 15, 250);

    ctx.fillRect(300, 285, 15, 255);
    ctx.fillRect(600, 285, 15, 255);

    ctx.fillRect(20, 270, 250, 15);
    ctx.fillRect(350, 270, 220, 15);
    ctx.fillRect(650, 270, 230, 15);

    // Room labels
    ctx.fillStyle = "#e9c58b";
    ctx.font = "17px Georgia";

    ctx.fillText("THE GREAT HALL", 75, 45);
    ctx.fillText("THE KING'S ROOM", 350, 45);
    ctx.fillText("THE ROYAL LIBRARY", 660, 45);
    ctx.fillText("THE ANCIENT CHAMBER", 60, 325);
    ctx.fillText("THE TREASURE HALL", 665, 325);

    // Door openings
    ctx.fillStyle = "#493323";
    ctx.fillRect(290, 115, 35, 65);
    ctx.fillRect(590, 115, 35, 65);
    ctx.fillRect(265, 260, 90, 35);
    ctx.fillRect(565, 260, 90, 35);

    // Torches
    drawTorch(45, 90);
    drawTorch(855, 90);
    drawTorch(45, 475);
    drawTorch(855, 475);
    drawTorch(450, 65);
    drawTorch(450, 490);
}

// =====================================
// TORCHES
// =====================================

function drawTorch(x, y) {

    ctx.fillStyle = "#9b632d";
    ctx.fillRect(x - 5, y, 10, 25);

    ctx.beginPath();
    ctx.arc(x, y - 3, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#ffb52e";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y - 4, 5, 0, Math.PI * 2);
    ctx.fillStyle = "#fff1a3";
    ctx.fill();
}

// =====================================
// DRAW CHECKPOINTS
// =====================================

function drawCheckpoints() {

    checkpoints.forEach((point, index) => {

        if (index < solved) {

            ctx.font = "30px Arial";
            ctx.fillText("✅", point.x - 15, point.y + 10);

        } else {

            ctx.beginPath();
            ctx.arc(point.x, point.y, 24, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(255,195,65,0.2)";
            ctx.fill();

            ctx.beginPath();
            ctx.arc(point.x, point.y, 14, 0, Math.PI * 2);
            ctx.fillStyle = "#e9ae43";
            ctx.fill();

            ctx.font = "20px Arial";
            ctx.fillText("❓", point.x - 11, point.y + 7);
        }
    });
}

// =====================================
// DRAW TREASURE
// =====================================

function drawTreasure() {

    ctx.font = "42px Arial";

    if (solved === riddles.length) {
        ctx.fillText("💎", treasure.x - 17, treasure.y - 28);
        ctx.fillText("👑", treasure.x - 17, treasure.y + 5);
    } else {
        ctx.fillText("🔒", treasure.x - 18, treasure.y);
        ctx.fillText("🧰", treasure.x - 18, treasure.y + 35);
    }
}

// =====================================
// DRAW EXPLORER
// =====================================

function drawPlayer() {

    ctx.beginPath();

    ctx.ellipse(
        player.x,
        player.y + 13,
        13,
        6,
        0,
        0,
        Math.PI * 2
    );

    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fill();

    ctx.font = "34px Arial";
    ctx.textAlign = "center";
    ctx.fillText("🧝", player.x, player.y + 10);
    ctx.textAlign = "left";
}

// =====================================
// DRAW GAME
// =====================================

function drawGame() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawCastle();
    drawCheckpoints();
    drawTreasure();
    drawPlayer();
}

// =====================================
// PLAYER MOVEMENT
// =====================================

function movePlayer() {

    if (activeRiddle !== null || gameWon) return;

    let nextX = player.x;
    let nextY = player.y;

    if (keys["ArrowUp"]) nextY -= player.speed;
    if (keys["ArrowDown"]) nextY += player.speed;
    if (keys["ArrowLeft"]) nextX -= player.speed;
    if (keys["ArrowRight"]) nextX += player.speed;

    nextX = Math.max(35, Math.min(865, nextX));
    nextY = Math.max(45, Math.min(525, nextY));

    player.x = nextX;
    player.y = nextY;

    checkCheckpoint();
    checkTreasure();
}

// Keyboard controls
document.addEventListener("keydown", function(event) {

    if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)
    ) {
        event.preventDefault();
        keys[event.key] = true;
    }
});

document.addEventListener("keyup", function(event) {
    keys[event.key] = false;
});

// On-screen movement controls
function setupMovementButton(buttonId, direction) {

    const button = document.getElementById(buttonId);

    button.addEventListener("pointerdown", function(event) {
        event.preventDefault();
        keys[direction] = true;
    });

    ["pointerup", "pointerleave", "pointercancel"].forEach(eventName => {
        button.addEventListener(eventName, function() {
            keys[direction] = false;
        });
    });
}

setupMovementButton("upBtn", "ArrowUp");
setupMovementButton("downBtn", "ArrowDown");
setupMovementButton("leftBtn", "ArrowLeft");
setupMovementButton("rightBtn", "ArrowRight");

// =====================================
// CHECK RIDDLE CHECKPOINTS
// =====================================

function checkCheckpoint() {

    if (activeRiddle !== null) return;

    for (let i = 0; i < checkpoints.length; i++) {

        if (i < solved) continue;

        const point = checkpoints[i];

        const distance = Math.hypot(
            player.x - point.x,
            player.y - point.y
        );

        if (distance < 32) {
            openRiddle(i);
            return;
        }
    }
}

// =====================================
// OPEN RIDDLE
// =====================================

function openRiddle(index) {

    activeRiddle = index;

    riddleQuestion.textContent = riddles[index].question;

    answerInput.value = "";
    feedback.textContent = "";

    // Hide the previous hint when a new riddle opens
    hintText.textContent = "";
    hintText.style.display = "none";

    riddleModal.style.display = "flex";

    setTimeout(() => answerInput.focus(), 100);
}

// =====================================
// HINT FEATURE
// =====================================

// This function is called directly by the HTML button.
window.showRiddleHint = function() {

    const hintElement = document.getElementById("hintText");

    if (activeRiddle === null) {
        hintElement.textContent = "Find a glowing checkpoint first!";
        hintElement.style.display = "block";
        return;
    }

    const currentHint = riddles[activeRiddle].hint;

    if (!currentHint) {
        hintElement.textContent = "No hint is available for this riddle.";
    } else {
        hintElement.textContent =
            "💡 Castle Guardian's Hint: " + currentHint;
    }

    hintElement.style.display = "block";
};

// =====================================
// CHECK ANSWER
// =====================================

function checkAnswer() {

    if (activeRiddle === null) return;

    const userAnswer = answerInput.value
        .trim()
        .toLowerCase()
        .replace(/[.!?]/g, "");

    if (userAnswer === "") {
        feedback.textContent = "Please enter an answer!";
        feedback.style.color = "#ffcc70";
        return;
    }

    const correctAnswers = riddles[activeRiddle].answers;

    if (correctAnswers.includes(userAnswer)) {

        feedback.textContent = "✨ Correct! You solved the riddle!";
        feedback.style.color = "#9cff9c";

        setTimeout(function() {

            solved++;

            solvedCount.textContent = solved;

            activeRiddle = null;

            riddleModal.style.display = "none";

            if (solved === riddles.length) {
                treasureStatus.textContent = "Unlocked!";
            }

        }, 1000);

    } else {

        feedback.textContent = "❌ Incorrect! Try again, brave explorer.";
        feedback.style.color = "#ff9999";
    }
}

document.getElementById("submitAnswer").addEventListener(
    "click",
    checkAnswer
);

answerInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        checkAnswer();
    }
});

// =====================================
// CHECK TREASURE
// =====================================

function checkTreasure() {

    const distance = Math.hypot(
        player.x - treasure.x,
        player.y - treasure.y
    );

    if (
        distance < 45 &&
        solved === riddles.length &&
        !gameWon
    ) {
        gameWon = true;
        victoryModal.style.display = "flex";
    }
}

// =====================================
// RESTART GAME
// =====================================

function restartGame() {

    player.x = 75;
    player.y = 75;

    solved = 0;
    activeRiddle = null;
    gameWon = false;

    solvedCount.textContent = "0";
    treasureStatus.textContent = "Locked";

    riddleModal.style.display = "none";
    victoryModal.style.display = "none";

    answerInput.value = "";
    feedback.textContent = "";

    hintText.textContent = "";
    hintText.style.display = "none";

    Object.keys(keys).forEach(key => {
        keys[key] = false;
    });

    drawGame();
}

document.getElementById("restartBtn").addEventListener(
    "click",
    restartGame
);

document.getElementById("playAgainBtn").addEventListener(
    "click",
    restartGame
);

// =====================================
// MAIN GAME LOOP
// =====================================

function gameLoop() {

    movePlayer();
    drawGame();

    requestAnimationFrame(gameLoop);
}

// Start game
drawGame();
gameLoop();
