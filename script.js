// =====================================
// AI VIRTUAL TREASURE HUNT
// Smart Adaptive Hiding Game
// =====================================

const locations = [
    "bed",
    "wardrobe",
    "bookshelf",
    "table",
    "curtains",
    "flowerpot",
    "sofa",
    "drawer"
];

// Difficulty score for each hiding location
const locationDifficulty = {
    bed: 1,
    table: 1,
    sofa: 2,
    flowerpot: 2,
    wardrobe: 3,
    curtains: 3,
    bookshelf: 4,
    drawer: 4
};

// Game variables
let hiddenLocation = "";
let treasure = "";
let player = "";
let attempts = 0;
let score = 0;
let gameOver = false;
let difficulty = "easy";
let searchedLocations = [];

// Learning history across rounds
let searchHistory = {};

locations.forEach(location => {
    searchHistory[location] = 0;
});

// Get page elements
const setupPanel = document.getElementById("setupPanel");
const gamePanel = document.getElementById("gamePanel");
const resultPanel = document.getElementById("resultPanel");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const hintBtn = document.getElementById("hintBtn");
const playAgainBtn = document.getElementById("playAgainBtn");

const message = document.getElementById("message");

// -------------------------------------
// SMART HIDING ENGINE
// -------------------------------------

function chooseHidingLocation() {

    let suitableLocations = locations.filter(location => {
        return !searchedLocations.includes(location);
    });

    // Fallback if all locations have been searched
    if (suitableLocations.length === 0) {
        suitableLocations = [...locations];
    }

    // Difficulty preference
    let preferredDifficulty = {
        easy: [1, 2],
        medium: [2, 3],
        hard: [3, 4]
    };

    // Calculate weights based on difficulty
    let weightedLocations = suitableLocations.map(location => {

        let level = locationDifficulty[location];

        let weight = preferredDifficulty[difficulty].includes(level)
            ? 5
            : 2;

        // Reduce preference for locations
        // that the player has searched frequently
        weight = weight / (1 + searchHistory[location]);

        return {
            location: location,
            weight: weight
        };
    });

    // Weighted random selection
    let totalWeight = weightedLocations.reduce(
        (total, item) => total + item.weight, 0
    );

    let randomValue = Math.random() * totalWeight;

    for (let item of weightedLocations) {
        randomValue -= item.weight;

        if (randomValue <= 0) {
            return item.location;
        }
    }

    return weightedLocations[0].location;
}

// -------------------------------------
// START GAME
// -------------------------------------

function startGame() {

    player = document.getElementById("playerName").value.trim();

    if (player === "") {
        alert("Please enter your name!");
        return;
    }

    treasure = document.getElementById("treasure").value;
    difficulty = document.getElementById("difficulty").value;

    attempts = 0;
    score = 0;
    gameOver = false;
    searchedLocations = [];

    hiddenLocation = chooseHidingLocation();

    // Hide setup and show game
    setupPanel.hidden = true;
    resultPanel.hidden = true;
    gamePanel.hidden = false;

    document.getElementById("displayName").textContent = player;

    updateStats();

    document.getElementById("instruction").textContent =
        "The AI has hidden your treasure. Find it!";

    message.textContent = "Choose a place to search!";

    // Reset all room locations
    document.querySelectorAll(".location").forEach(button => {
        button.disabled = false;
        button.classList.remove("wrong", "correct");
        button.querySelector("small").textContent =
            button.dataset.location.charAt(0).toUpperCase() +
            button.dataset.location.slice(1);
    });
}

// -------------------------------------
// SEARCH LOCATION
// -------------------------------------

function searchLocation(location, button) {

    if (gameOver || searchedLocations.includes(location)) {
        return;
    }

    attempts++;

    searchedLocations.push(location);

    // Remember player's searching behaviour
    searchHistory[location]++;

    if (location === hiddenLocation) {

        gameOver = true;

        button.classList.add("correct");

        button.querySelector("small").textContent =
            "FOUND " + treasure;

        // Score calculation
        let difficultyPoints = {
            easy: 50,
            medium: 100,
            hard: 150
        };

        let bonus = Math.max(0, 50 - (attempts - 1) * 10);

        score = difficultyPoints[difficulty] + bonus;

        message.textContent =
            "🎉 Amazing! You found the treasure!";

        updateStats();

        showResult();

    } else {

        button.classList.add("wrong");
        button.disabled = true;

        button.querySelector("small").textContent =
            "Not here!";

        message.textContent =
            "❌ Not this place! Try another location.";

        updateStats();
    }
}

// -------------------------------------
// UPDATE SCORE AND ATTEMPTS
// -------------------------------------

function updateStats() {

    document.getElementById("attempts").textContent = attempts;

    document.getElementById("score").textContent = score;
}

// -------------------------------------
// SHOW WINNING RESULT
// -------------------------------------

function showResult() {

    setTimeout(() => {

        gamePanel.hidden = true;
        resultPanel.hidden = false;

        document.getElementById("foundTreasure").textContent =
            treasure;

        document.getElementById("resultText").textContent =
            "Congratulations, " + player +
            "! You found the treasure in " +
            attempts + " attempt(s) and earned " +
            score + " points!";

    }, 700);
}

// -------------------------------------
// AI HINT SYSTEM
// -------------------------------------

function giveHint() {

    if (gameOver) {
        return;
    }

    let difficultyHints = {
        easy: "The AI has selected an easier hiding spot.",
        medium: "The AI has selected a moderately difficult hiding spot.",
        hard: "The AI has selected a challenging hiding spot."
    };

    message.textContent = "💡 " + difficultyHints[difficulty];
}

// -------------------------------------
// NEW GAME
// -------------------------------------

function newGame() {

    gamePanel.hidden = true;
    resultPanel.hidden = true;
    setupPanel.hidden = false;

    document.getElementById("playerName").value = player;

    // The search history is retained for adaptive selection
}

// -------------------------------------
// EVENT LISTENERS
// -------------------------------------

startBtn.addEventListener("click", startGame);

restartBtn.addEventListener("click", newGame);

playAgainBtn.addEventListener("click", newGame);

hintBtn.addEventListener("click", giveHint);

document.querySelectorAll(".location").forEach(button => {

    button.addEventListener("click", () => {

        searchLocation(button.dataset.location, button);

    });

});

console.log("AI Treasure Hunt is ready!");
