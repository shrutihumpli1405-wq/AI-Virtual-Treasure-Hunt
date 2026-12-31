
const locations = [
    "bed",
    "wardrobe",
    "bookshelf",
    "curtains",
    "sofa",
    "table",
    "drawer",
    "flowerpot"
];

const locationDifficulty = {
    bed: 1,
    wardrobe: 3,
    bookshelf: 4,
    curtains: 2,
    sofa: 1,
    table: 2,
    drawer: 4,
    flowerpot: 3
};

let hiddenLocation = "";
let treasure = "";
let player = "";
let difficulty = "easy";

let attempts = 0;
let score = 0;
let gameOver = false;

let searchedLocations = [];

let searchHistory = {};

locations.forEach(location => {
    searchHistory[location] = 0;
});

// DOM ELEMENTS

const setupPanel = document.getElementById("setupPanel");
const gamePanel = document.getElementById("gamePanel");
const resultPanel = document.getElementById("resultPanel");

const message = document.getElementById("message");

// SMART ADAPTIVE HIDING SYSTEM

function chooseHidingLocation() {

    const preferences = {
        easy: [1, 2],
        medium: [2, 3],
        hard: [3, 4]
    };

    let candidates = locations.filter(
        location => !searchedLocations.includes(location)
    );

    if (candidates.length === 0) {
        candidates = [...locations];
    }

    let weighted = candidates.map(location => {

        let level = locationDifficulty[location];

        let weight = preferences[difficulty].includes(level)
            ? 5
            : 2;

        // Learn from previously searched locations
        weight = weight / (1 + searchHistory[location]);

        return {
            location: location,
            weight: weight
        };
    });

    let total = weighted.reduce(
        (sum, item) => sum + item.weight, 0
    );

    let random = Math.random() * total;

    for (let item of weighted) {

        random -= item.weight;

        if (random <= 0) {
            return item.location;
        }
    }

    return weighted[0].location;
}

// START GAME

function startGame() {

    player = document.getElementById("playerName").value.trim();

    if (!player) {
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

    setupPanel.hidden = true;
    resultPanel.hidden = true;
    gamePanel.hidden = false;

    document.getElementById("displayName").textContent = player;

    updateStats();

    message.textContent =
        "🔍 The castle holds a secret. Search carefully!";

    document.getElementById("instruction").textContent =
        "Choose an object in any room to search.";

    document.querySelectorAll(".location").forEach(button => {

        button.disabled = false;

        button.classList.remove("wrong", "correct");

        button.querySelector("small").textContent =
            button.dataset.location.charAt(0).toUpperCase() +
            button.dataset.location.slice(1);
    });

    console.log("AI selected hiding location:", hiddenLocation);
}

// SEARCH OBJECT

function searchLocation(location, button) {

    if (gameOver || searchedLocations.includes(location)) {
        return;
    }

    attempts++;

    searchedLocations.push(location);

    // Update player search history
    searchHistory[location]++;

    if (location === hiddenLocation) {

        gameOver = true;

        button.classList.add("correct");

        button.querySelector("small").textContent =
            "TREASURE FOUND!";

        const basePoints = {
            easy: 50,
            medium: 100,
            hard: 150
        };

        const bonus = Math.max(
            0,
            50 - (attempts - 1) * 10
        );

        score = basePoints[difficulty] + bonus;

        message.textContent =
            "🎉 Congratulations! You discovered the treasure!";

        updateStats();

        showResult();

    } else {

        button.classList.add("wrong");
        button.disabled = true;

        button.querySelector("small").textContent =
            "Nothing found!";

        message.textContent =
            "❌ No treasure here! Explore another object.";

        updateStats();
    }
}

// UPDATE SCORE AND ATTEMPTS

function updateStats() {

    document.getElementById("attempts").textContent = attempts;

    document.getElementById("score").textContent = score;
}

// MAGIC HINT

function giveHint() {

    if (gameOver) return;

    let level = locationDifficulty[hiddenLocation];

    let hint = "";

    if (level === 1) {
        hint = "The treasure is hiding near something comfortable!";
    } else if (level === 2) {
        hint = "Look around something used every day!";
    } else if (level === 3) {
        hint = "Search near something that stores or holds things!";
    } else {
        hint = "The treasure is in a place where knowledge or secrets are kept!";
    }

    message.textContent = "✨ Magic clue: " + hint;
}

// DISPLAY WINNING RESULT

function showResult() {

    setTimeout(() => {

        gamePanel.hidden = true;
        resultPanel.hidden = false;

        document.getElementById("foundTreasure").textContent =
            treasure;

        document.getElementById("resultText").textContent =
            "Well done, " + player +
            "! You found the treasure in " +
            attempts + " attempt(s) and earned " +
            score + " points!";

    }, 600);
}

// NEW GAME

function newGame() {

    resultPanel.hidden = true;
    gamePanel.hidden = true;
    setupPanel.hidden = false;

    document.getElementById("playerName").value = player;
}

// BUTTON EVENTS

document.getElementById("startBtn")
    .addEventListener("click", startGame);

document.getElementById("hintBtn")
    .addEventListener("click", giveHint);

document.getElementById("restartBtn")
    .addEventListener("click", newGame);

document.getElementById("playAgainBtn")
    .addEventListener("click", newGame);

// CONNECT ALL CASTLE OBJECTS

document.querySelectorAll(".location").forEach(button => {

    button.addEventListener("click", () => {

        searchLocation(
            button.dataset.location,
            button
        );

    });

});

console.log("Ancient Castle Treasure Hunt loaded!");
document.getElementById("startBtn").addEventListener("click", function () {

    const name = document.getElementById("playerName").value.trim();

    if (name === "") {
        alert("Please enter your name first!");
        return;
    }

    document.getElementById("setupPanel").style.display = "none";
    document.getElementById("gamePanel").style.display = "block";

    document.getElementById("displayName").textContent = name;

});
