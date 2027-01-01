
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const world = {
    width: 1800,
    height: 1100
};

let player = {
    x: 100,
    y: 500,
    size: 32,
    speed: 3,
    direction: "right"
};

let camera = { x: 0, y: 0 };

let held = {};
let solved = 0;
let activeRiddle = false;
let gameOver = false;

// FIVE RIDDLES
const riddles = [
    {
        question: "I follow you everywhere in the light, but disappear in darkness. What am I?",
        answer: "shadow",
        hint: "Look down when you stand in sunlight. Something follows your movements!"
    },
    {
        question: "I open doors but have no hands. What am I?",
        answer: "key",
        hint: "You need me to unlock a locked door. I am usually made of metal."
    },
    {
        question: "I have a wick and give light, but slowly disappear as I burn. What am I?",
        answer: "candle",
        hint: "I produce light using a flame, and I become shorter as time passes."
    },
    {
        question: "I have hands but cannot clap. I tell you something every day. What am I?",
        answer: "clock",
        hint: "I have two hands, but I cannot hold anything. I help you know the time."
    },
    {
        question: "I am hidden in a chest, precious and bright, and every explorer dreams of finding me. What am I?",
        answer: "treasure",
        hint: "I am valuable, often kept inside a locked chest, and explorers search for me."
    }
];

// CHECKPOINT LOCATIONS
const checkpoints = [
    {x: 350, y: 280},
    {x: 650, y: 780},
    {x: 950, y: 280},
    {x: 1250, y: 780},
    {x: 1500, y: 280}
];

// CASTLE OBSTACLES
const obstacles = [
    {x: 260, y: 100, w: 60, h: 150},
    {x: 520, y: 400, w: 100, h: 90},
    {x: 800, y: 100, w: 70, h: 160},
    {x: 1080, y: 450, w: 100, h: 90},
    {x: 1370, y: 100, w: 70, h: 160}
];

// DRAW CASTLE
function drawCastle() {

    ctx.fillStyle = "#493322";
    ctx.fillRect(0, 0, world.width, world.height);

    for(let x = 0; x < world.width; x += 100) {
        for(let y = 0; y < world.height; y += 80) {
            ctx.strokeStyle = "#745337";
            ctx.lineWidth = 3;
            ctx.strokeRect(x, y, 100, 80);
        }
    }

    ctx.fillStyle = "#21140e";
    ctx.fillRect(0, 0, world.width, 45);
    ctx.fillRect(0, 0, 45, world.height);
    ctx.fillRect(0, world.height - 45, world.width, 45);
    ctx.fillRect(world.width - 45, 0, 45, world.height);

    obstacles.forEach(o => {
        ctx.fillStyle = "#24150e";
        ctx.fillRect(o.x, o.y, o.w, o.h);

        ctx.fillStyle = "#9b7248";
        ctx.fillRect(o.x - 8, o.y, o.w + 16, 15);
        ctx.fillRect(o.x - 8, o.y + o.h - 15, o.w + 16, 15);
    });

    for(let i = 0; i < world.width; i += 280) {
        ctx.font = "30px Arial";
        ctx.fillText("🔥", i + 100, 85);
        ctx.fillText("🔥", i + 100, world.height - 75);
    }

    checkpoints.forEach((point, index) => {
        ctx.font = "36px Arial";

        if(index < solved) {
            ctx.fillText("✅", point.x - 18, point.y + 12);
        } else {
            ctx.fillText("✨", point.x - 18, point.y + 12);
        }
    });

    ctx.font = "65px Arial";

    if(solved === 5) {
        ctx.fillText("💎", 1650, 920);
    } else {
        ctx.fillText("🔒", 1650, 920);
    }
}

// DRAW EXPLORER
function drawExplorer() {

    ctx.save();
    ctx.translate(player.x, player.y);

    ctx.font = "48px Arial";
    ctx.textAlign = "center";

    if(player.direction === "left") {
        ctx.scale(-1, 1);
    }

    ctx.fillText("🧝", 0, 15);

    ctx.restore();
}

// CAMERA AND DISPLAY
function draw() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    camera.x = Math.max(0, Math.min(
        player.x - canvas.width / 2,
        world.width - canvas.width
    ));

    camera.y = Math.max(0, Math.min(
        player.y - canvas.height / 2,
        world.height - canvas.height
    ));

    ctx.save();
    ctx.translate(-camera.x, -camera.y);

    drawCastle();
    drawExplorer();

    ctx.restore();

    requestAnimationFrame(draw);
}

// CHECK WALL COLLISION
function collision(nx, ny) {

    const r = 22;

    if(
        nx < 65 || ny < 65 ||
        nx > world.width - 65 ||
        ny > world.height - 65
    ) return true;

    return obstacles.some(o =>
        nx + r > o.x &&
        nx - r < o.x + o.w &&
        ny + r > o.y &&
        ny - r < o.y + o.h
    );
}

// PLAYER MOVEMENT
function move() {

    if(activeRiddle || gameOver) return;

    let dx = 0;
    let dy = 0;

    if(held.up) dy -= 1;
    if(held.down) dy += 1;
    if(held.left) dx -= 1;
    if(held.right) dx += 1;

    if(dx !== 0 && dy !== 0) {
        dx *= 0.707;
        dy *= 0.707;
    }

    if(dx !== 0 || dy !== 0) {

        if(dx < 0) player.direction = "left";
        if(dx > 0) player.direction = "right";

        let nx = player.x + dx * player.speed;
        let ny = player.y + dy * player.speed;

        if(!collision(nx, player.y)) player.x = nx;
        if(!collision(player.x, ny)) player.y = ny;
    }

    checkCheckpoint();
    checkTreasure();

    document.getElementById("location").textContent =
        player.x < 400 ? "Castle Entrance" :
        player.x < 850 ? "Ancient Corridor" :
        player.x < 1300 ? "Secret Chambers" :
        "Treasure Hall";
}

// RIDDLE CHECKPOINT
function checkCheckpoint() {

    if(solved >= 5) return;

    const point = checkpoints[solved];

    const distance = Math.hypot(
        player.x - point.x,
        player.y - point.y
    );

    if(distance < 55) {

        held = {};
        activeRiddle = true;

        document.getElementById("stage").textContent =
            "Ancient Challenge " + (solved + 1) + " of 5";

        document.getElementById("question").textContent =
            riddles[solved].question;

        document.getElementById("answer").value = "";

        document.getElementById("feedback").textContent = "";

        // CLEAR PREVIOUS RIDDLE HINT
        document.getElementById("hintText").textContent = "";

        document.getElementById("riddleModal").style.display = "flex";

        document.getElementById("guardian").textContent =
            "You have reached an ancient checkpoint. Solve this riddle to continue!";
    }
}

// CHECK RIDDLE ANSWER
function checkAnswer() {

    if(!activeRiddle || solved >= 5) return;

    const answer = document.getElementById("answer")
        .value.trim().toLowerCase();

    if(answer === riddles[solved].answer) {

        solved++;

        document.getElementById("feedback").textContent =
            "✨ Correct! The ancient seal is unlocked!";

        document.getElementById("progress").textContent =
            "Riddles Solved: " + solved + " / 5";

        document.getElementById("journal").textContent =
            "You successfully solved " + solved + " ancient riddles.";

        document.getElementById("guardian").textContent =
            solved === 5
            ? "Magnificent! All five seals are broken. The treasure is now unlocked!"
            : "Excellent! Continue exploring to discover your next challenge.";

        setTimeout(() => {

            document.getElementById("riddleModal").style.display = "none";

            activeRiddle = false;

            if(solved === 5) {
                document.getElementById("message").textContent =
                    "All five riddles solved! Find the glowing treasure chest!";
            }

        }, 1000);

    } else {

        document.getElementById("feedback").textContent =
            "❌ Incorrect! Think carefully and try again.";
    }
}

// NEW HINT FEATURE
function showRiddleHint() {

    if(!activeRiddle || solved >= 5) return;

    document.getElementById("hintText").textContent =
        "💡 Castle Guardian's Hint: " + riddles[solved].hint;
}

// AI GUARDIAN GENERAL HINT
function getHint() {

    if(activeRiddle) {
        showRiddleHint();
        return;
    }

    let hint;

    if(solved === 0) {
        hint = "Explore the castle and find the first glowing checkpoint.";
    } else if(solved < 5) {
        hint = "You have solved " + solved +
            " riddles. Find the next glowing checkpoint!";
    } else {
        hint = "All five riddles are solved. Find the treasure chest!";
    }

    document.getElementById("guardian").textContent =
        "🤖 Guardian: " + hint;
}

// TREASURE DETECTION
function checkTreasure() {

    if(solved !== 5 || gameOver) return;

    const distance = Math.hypot(
        player.x - 1650,
        player.y - 920
    );

    if(distance < 65) {

        gameOver = true;
        held = {};

        document.getElementById("winModal").style.display = "flex";
    }
}

// RESTART GAME
function restartGame() {

    player.x = 100;
    player.y = 500;
    player.direction = "right";

    solved = 0;
    activeRiddle = false;
    gameOver = false;
    held = {};

    document.getElementById("progress").textContent =
        "Riddles Solved: 0 / 5";

    document.getElementById("message").textContent =
        "Welcome, explorer! Begin your journey.";

    document.getElementById("guardian").textContent =
        "Brave explorer, five ancient mysteries guard the treasure.";

    document.getElementById("journal").textContent =
        "Your adventure is about to begin.";

    document.getElementById("riddleModal").style.display = "none";
    document.getElementById("winModal").style.display = "none";
}

// NAVIGATION BUTTONS
document.querySelectorAll("[data-dir]").forEach(button => {

    const direction = button.dataset.dir;

    button.addEventListener("pointerdown", e => {
        e.preventDefault();
        held[direction] = true;
    });

    button.addEventListener("pointerup", () => {
        held[direction] = false;
    });

    button.addEventListener("pointerleave", () => {
        held[direction] = false;
    });

    button.addEventListener("pointercancel", () => {
        held[direction] = false;
    });
});

// KEYBOARD NAVIGATION
document.addEventListener("keydown", e => {

    const keys = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right"
    };

    if(keys[e.key]) {
        e.preventDefault();
        held[keys[e.key]] = true;
    }

    if(e.key === "Enter" && activeRiddle) {
        checkAnswer();
    }
});

document.addEventListener("keyup", e => {

    const keys = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right"
    };

    if(keys[e.key]) {
        held[keys[e.key]] = false;
    }
});

window.addEventListener("blur", () => {
    held = {};
});

// GAME LOOP
function gameLoop() {
    move();
    requestAnimationFrame(gameLoop);
}

draw();
gameLoop();
