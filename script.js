// ======================================
// AI MEDIEVAL CASTLE TREASURE HUNT
// ======================================

// Game variables
let playerName = "";
let difficulty = "easy";
let treasure = "gold";

let attempts = 0;
let score = 100;
let hiddenLocation = "";
let gameOver = false;

let searchedLocations = [];
let locationHistory = {};

// All searchable castle locations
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

// Location difficulty levels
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

// ======================================
// PAGE ELEMENTS
// ======================================

const setupPanel = document.getElementById("setupPanel");
const gamePanel = document.getElementById("gamePanel");
const resultPanel = document.getElementById("resultPanel");

const startBtn = document.getElementById("startBtn");
const hintBtn = document.getElementById("hintBtn");
const restartBtn = document.getElementById("restartBtn");
const playAgainBtn = document.getElementById("playAgainBtn");

// ======================================
// START GAME
// ======================================

startBtn.addEventListener("click", function () {

    playerName = document.getElementById("playerName").value.trim();

    difficulty = document.getElementById("difficulty").value;

    const nameField = document.getElementById("displayName");

    if (playerName === "") {
        alert("Please enter your name before entering the castle!");
        return;
    }

    treasure = document.getElementById("treasure")
        ? document.getElementById("treasure").value
        : "gold";

    attempts = 0;
    score = 100;
    searchedLocations = [];
    gameOver = false;

    nameField.textContent = playerName;

    setupPanel.style.display = "none";
    gamePanel.style.display = "block";
    resultPanel.style.display = "none";

    updateScore();

    document.getElementById("instruction").textContent =
        "Welcome " + playerName +
        "! Explore the ancient castle and find the hidden treasure.";

    document.getElementById("message").textContent =
        "The knight has entered the castle. Search carefully!";

    document.getElementById("foundTreasure").textContent = "";

    hideTreasure();

    enableObjects();

});

// ======================================
// AI-INSPIRED TREASURE HIDING
// ======================================

function hideTreasure() {

    let possibleLocations = locations.filter(location => {

        return !searchedLocations.includes(location);

    });

    if (possibleLocations.length === 0) {
        searchedLocations = [];
        possibleLocations = [...locations];
    }

    // Difficulty-based location selection
    if (difficulty === "easy") {

        const easyLocations = possibleLocations.filter(
            location => locationDifficulty[location] === "easy"
        );

        possibleLocations = easyLocations.length > 0
            ? easyLocations
            : possibleLocations;

    }

    else if (difficulty === "medium") {

        const mediumLocations = possibleLocations.filter(
            location => locationDifficulty[location] !== "hard"
        );

        possibleLocations = mediumLocations.length > 0
            ? mediumLocations
            : possibleLocations;

    }

    // Give preference to locations searched less often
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

// ======================================
// CLICKABLE CASTLE OBJECTS
// ======================================

locations.forEach(location => {

    const object = document.getElementById(location);

    if (object) {

        object.addEventListener("click", function () {

            searchObject(location);

        });

    }

});

// ======================================
// SEARCH OBJECT
// ======================================

function searchObject(location) {
    
let explorerMoving = false;

// Move explorer towards the selected object
function moveExplorerTo(location) {

    const explorer = document.getElementById("knight");
    const castle = document.querySelector(".castle-scene");
    const target = document.getElementById(location);

    if (!explorer || !castle || !target) return;

    const castleRect = castle.getBoundingClientRect();
    const targetRect = target.getBoundingClientRect();

    const newLeft =
        targetRect.left - castleRect.left +
        targetRect.width / 2 - explorer.offsetWidth / 2;

    const newTop =
        targetRect.top - castleRect.top +
        targetRect.height / 2 - explorer.offsetHeight / 2;

    explorer.style.left = Math.max(
        0,
        Math.min(newLeft, castle.clientWidth - explorer.offsetWidth)
    ) + "px";

    explorer.style.top = Math.max(
        0,
        Math.min(newTop, castle.clientHeight - explorer.offsetHeight)
    ) + "px";

    explorer.classList.add("walking");

    setTimeout(() => {
        explorer.classList.remove("walking");
    }, 850);
}


// Search selected object
function searchObject(location) {

    if (gameOver || explorerMoving) return;

    if (searchedLocations.includes(location)) {
        document.getElementById("message").textContent =
            "You have already searched this object! Try another one.";
        return;
    }

    explorerMoving = true;

    document.getElementById("message").textContent =
        "🏰 The explorer is walking towards " + location + "...";

    moveExplorerTo(location);

    setTimeout(() => {

        explorerMoving = false;

        if (gameOver) return;

        attempts++;
        searchedLocations.push(location);

        if (location === hiddenLocation) {

            gameOver = true;

            document.getElementById("message").textContent =
                "🎉 The explorer found the hidden treasure!";

            document.getElementById("foundTreasure").textContent =
                "🏆 You discovered: " + getTreasureName();

            document.getElementById("instruction").textContent =
                "Congratulations, " + playerName +
                "! Your adventure is complete.";

            updateScore();
            disableObjects();
            showResult();

        } else {

            score = Math.max(0, score - 10);

            document.getElementById("message").textContent =
                "🔍 The explorer searched this place, but found nothing!";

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


    

        

        

// ======================================
// TREASURE NAME
// ======================================

function getTreasureName() {

    const treasureNames = {
        gold: "Golden Treasure",
        diamond: "Diamond",
        crown: "Royal Crown"
    };

    return treasureNames[treasure] || "Golden Treasure";

}

// ======================================
// UPDATE SCORE
// ======================================

function updateScore() {

    document.getElementById("attempts").textContent = attempts;

    document.getElementById("score").textContent = score;

}

// ======================================
// HINT SYSTEM
// ======================================

hintBtn.addEventListener("click", function () {

    if (gameOver) return;

    const hint = getHint();

    document.getElementById("message").textContent =
        "🔍 Hint: " + hint;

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

// ======================================
// ENABLE AND DISABLE OBJECTS
// ======================================

function disableObjects() {

    locations.forEach(location => {

        const object = document.getElementById(location);

        if (object) object.disabled = true;

    });

}

function enableObjects() {

    locations.forEach(location => {

        const object = document.getElementById(location);

        if (object) object.disabled = false;

    });

}

// ======================================
// RESULT PANEL
// ======================================

function showResult() {

    gamePanel.style.display = "block";
    resultPanel.style.display = "block";

    document.getElementById("resultText").textContent =
        playerName +
        ", your final score is " + score +
        " and you made " + attempts + " attempts.";

}

// ======================================
// RESTART GAME
// ======================================

restartBtn.addEventListener("click", function () {

    attempts = 0;
    score = 100;
    searchedLocations = [];
    gameOver = false;

    resultPanel.style.display = "none";

    document.getElementById("message").textContent =
        "A new treasure has been hidden. Start searching!";

    document.getElementById("foundTreasure").textContent = "";

    document.getElementById("instruction").textContent =
        "Search the ancient castle and discover the hidden treasure!";

    updateScore();

    hideTreasure();

    enableObjects();

});

// ======================================
// PLAY AGAIN
// ======================================

playAgainBtn.addEventListener("click", function () {

    resultPanel.style.display = "none";

    gamePanel.style.display = "none";

    setupPanel.style.display = "block";

    document.getElementById("playerName").value = "";

});
