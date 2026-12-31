
// ==========================================
// AI MEDIEVAL CASTLE TREASURE HUNT
// ==========================================

// GAME VARIABLES

let playerName = "";
let difficulty = "easy";
let treasure = "gold";

let attempts = 0;
let score = 100;

let hiddenLocation = "";
let gameOver = false;
let explorerMoving = false;

let searchedLocations = [];
let locationHistory = {};


// ALL CASTLE SEARCH LOCATIONS

const locations = [
    "bed",
    "wardrobe",
    "curtains",
    "bookshelf",
    "drawer",
    "table",
    "sofa",
    "flowerpot"
];


// LOCATION DIFFICULTY

const locationDifficulty = {
    bed: "easy",
    wardrobe: "medium",
    curtains: "easy",
    bookshelf: "medium",
    drawer: "hard",
    table: "easy",
    sofa: "medium",
    flowerpot: "hard"
};


// PAGE ELEMENTS

const setupPanel = document.getElementById("setupPanel");
const gamePanel = document.getElementById("gamePanel");
const resultPanel = document.getElementById("resultPanel");

const startBtn = document.getElementById("startBtn");
const hintBtn = document.getElementById("hintBtn");
const restartBtn = document.getElementById("restartBtn");
const playAgainBtn = document.getElementById("playAgainBtn");


// ==========================================
// START GAME
// ==========================================

startBtn.addEventListener("click", function () {

    playerName = document.getElementById("playerName").value.trim();

    if (playerName === "") {
        alert("Please enter your name!");
        return;
    }

    difficulty = document.getElementById("difficulty").value;

    treasure = document.getElementById("treasure").value;

    attempts = 0;
    score = 100;
    searchedLocations = [];
    gameOver = false;
    explorerMoving = false;

    document.getElementById("displayName").textContent = playerName;

    setupPanel.style.display = "none";
    gamePanel.style.display = "block";
    resultPanel.style.display = "none";

    document.getElementById("instruction").textContent =
        "Welcome " + playerName +
        "! Explore the castle and discover the hidden treasure.";

    document.getElementById("message").textContent =
        "Your adventure begins! Choose an object to search.";

    document.getElementById("foundTreasure").textContent = "";

    resetExplorer();

    hideTreasure();
    enableObjects();
    updateScore();

});


// ==========================================
// AI-INSPIRED TREASURE HIDING
// ==========================================

function hideTreasure() {

    let possibleLocations = locations.filter(location =>
        !searchedLocations.includes(location)
    );

    if (possibleLocations.length === 0) {
        possibleLocations = [...locations];
    }

    // EASY MODE

    if (difficulty === "easy") {

        const easyLocations = possibleLocations.filter(
            location => locationDifficulty[location] === "easy"
        );

        if (easyLocations.length > 0) {
            possibleLocations = easyLocations;
        }
    }

    // MEDIUM MODE

    else if (difficulty === "medium") {

        const mediumLocations = possibleLocations.filter(
            location => locationDifficulty[location] !== "hard"
        );

        if (mediumLocations.length > 0) {
            possibleLocations = mediumLocations;
        }
    }

    // ADAPTIVE WEIGHTED RANDOM SELECTION

    const weights = possibleLocations.map(location => {

        const history = locationHistory[location] || 0;

        return 1 / (history + 1);

    });

    const totalWeight = weights.reduce((a, b) => a + b, 0);

    let randomValue = Math.random() * totalWeight;

    hiddenLocation = possibleLocations[0];

    for (let i = 0; i < possibleLocations.length; i++) {

        randomValue -= weights[i];

        if (randomValue <= 0) {
            hiddenLocation = possibleLocations[i];
            break;
        }
    }

    locationHistory[hiddenLocation] =
        (locationHistory[hiddenLocation] || 0) + 1;

}


// ==========================================
// EXPLORER MOVEMENT
// ==========================================

function resetExplorer() {

    const explorer = document.getElementById("knight");

    if (!explorer) return;

    explorer.style.left = "40px";
    explorer.style.top = "420px";

    explorer.classList.remove("walking");

}


function moveExplorerTo(location) {

    const explorer = document.getElementById("knight");
    const castle = document.querySelector(".castle-scene");
    const target = document.getElementById(location);

    if (!explorer || !castle || !target) return;

    const castleRect = castle.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    const newLeft =
        targetRect.left - castleRect.left +
        targetRect.width / 2 -
        explorer.offsetWidth / 2;

    const newTop =
        targetRect.top - castleRect.top +
        targetRect.height / 2 -
        explorer.offsetHeight / 2;

    const maxLeft = castle.clientWidth - explorer.offsetWidth;
    const maxTop = castle.clientHeight - explorer.offsetHeight;

    explorer.style.left =
        Math.max(0, Math.min(newLeft, maxLeft)) + "px";

    explorer.style.top =
        Math.max(0, Math.min(newTop, maxTop)) + "px";

    explorer.classList.add("walking");

    setTimeout(function () {
        explorer.classList.remove("walking");
    }, 850);

}


// ==========================================
// CONNECT CASTLE OBJECTS
// ==========================================

locations.forEach(function (location) {

    const object = document.getElementById(location);

    if (object) {

        object.addEventListener("click", function () {

            searchObject(location);

        });

    }

});


// ==========================================
// SEARCH OBJECT
// ==========================================

function searchObject(location) {

    if (gameOver || explorerMoving) return;

    if (searchedLocations.includes(location)) {

        document.getElementById("message").textContent =
            "You have already searched this object!";

        return;
    }

    explorerMoving = true;

    document.getElementById("message").textContent =
        "🏰 The explorer is walking towards the " + location + "...";

    moveExplorerTo(location);

    setTimeout(function () {

        explorerMoving = false;

        if (gameOver) return;

        attempts++;

        searchedLocations.push(location);

        // TREASURE FOUND

        if (location === hiddenLocation) {

            gameOver = true;

            document.getElementById("message").textContent =
                "🎉 Congratulations! The explorer discovered the treasure!";

            document.getElementById("foundTreasure").textContent =
                "🏆 You found: " + getTreasureName();

            document.getElementById("instruction").textContent =
                "Well done, " + playerName +
                "! You completed the castle adventure.";

            updateScore();
            disableObjects();
            showResult();

        }

        // TREASURE NOT FOUND

        else {

            score = Math.max(0, score - 10);

            document.getElementById("message").textContent =
                "🔍 Nothing here! The explorer continues searching.";

            document.getElementById("foundTreasure").textContent = "";

            updateScore();

            if (searchedLocations.length === locations.length) {

                gameOver = true;

                document.getElementById("message").textContent =
                    "The explorer searched the entire castle!";

                disableObjects();
                showResult();

            }
        }

    }, 850);

}


// ==========================================
// TREASURE NAME
// ==========================================

function getTreasureName() {

    const treasureNames = {
        gold: "Golden Treasure",
        diamond: "Diamond",
        crown: "Royal Crown"
    };

    return treasureNames[treasure] || "Golden Treasure";

}


// ==========================================
// UPDATE SCORE
// ==========================================

function updateScore() {

    document.getElementById("attempts").textContent = attempts;

    document.getElementById("score").textContent = score;

}


// ==========================================
// HINT SYSTEM
// ==========================================

hintBtn.addEventListener("click", function () {

    if (gameOver || !hiddenLocation) return;

    document.getElementById("message").textContent =
        "🔍 Hint: " + getHint();

});


function getHint() {

    const hiddenDifficulty = locationDifficulty[hiddenLocation];

    if (difficulty === "easy") {

        return "The treasure is hidden in an easy-to-find place.";

    }

    if (difficulty === "medium") {

        if (hiddenDifficulty === "easy") {
            return "Look in a simple place inside the castle.";
        }

        return "Search carefully. The hiding place is not very obvious.";

    }

    if (hiddenDifficulty === "hard") {

        return "The treasure is hidden in a secret or unusual place.";

    }

    return "Look carefully at the castle furniture and decorations.";

}


// ==========================================
// ENABLE OBJECTS
// ==========================================

function enableObjects() {

    locations.forEach(function (location) {

        const object = document.getElementById(location);

        if (object) {
            object.disabled = false;
        }

    });

}


// ==========================================
// DISABLE OBJECTS
// ==========================================

function disableObjects() {

    locations.forEach(function (location) {

        const object = document.getElementById(location);

        if (object) {
            object.disabled = true;
        }

    });

}


// ==========================================
// RESULT SCREEN
// ==========================================

function showResult() {

    gamePanel.style.display = "block";

    resultPanel.style.display = "block";

    document.getElementById("resultText").textContent =
        playerName +
        ", your final score is " + score +
        " and you made " + attempts + " attempts.";

}


// ==========================================
// RESTART HUNT
// ==========================================

restartBtn.addEventListener("click", function () {

    attempts = 0;
    score = 100;

    searchedLocations = [];

    gameOver = false;
    explorerMoving = false;

    resultPanel.style.display = "none";

    document.getElementById("message").textContent =
        "A new treasure has been hidden. Start searching!";

    document.getElementById("foundTreasure").textContent = "";

    document.getElementById("instruction").textContent =
        "Search the ancient castle and discover the hidden treasure!";

    resetExplorer();

    hideTreasure();
    enableObjects();
    updateScore();

});


// ==========================================
// PLAY AGAIN
// ==========================================

playAgainBtn.addEventListener("click", function () {

    resultPanel.style.display = "none";

    gamePanel.style.display = "none";

    setupPanel.style.display = "block";

    document.getElementById("playerName").value = "";

});
