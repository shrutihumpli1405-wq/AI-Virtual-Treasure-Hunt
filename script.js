
const rooms = [
    {
        name: "Castle Entrance",
        title: "The Forgotten Entrance",
        description: "The heavy gates close behind you. Dust fills the air. Search the entrance for the first secret clue.",
        objects: [
            { name: "🕯 Ancient Candle", clue: "A candle reveals a secret symbol on the castle wall." },
            { name: "🛡 Royal Shield", clue: "Behind the shield, you discover a golden key." },
            { name: "📜 Old Scroll", clue: "The scroll mentions a mysterious book in the library." }
        ],
        question: "I have pages but I am not a tree. I hold stories but I cannot speak. What am I?",
        answer: ["book", "a book"],
        hint: "You can read me.",
        solved: false
    },
    {
        name: "Ancient Library",
        title: "The King's Ancient Library",
        description: "You enter a dusty library filled with ancient books and mysterious objects. Something is hidden here.",
        objects: [
            { name: "📚 Old Books", clue: "One book contains a map of a secret dungeon." },
            { name: "🗝 Silver Key", clue: "The silver key has a strange symbol engraved on it." },
            { name: "🪞 Magic Mirror", clue: "The mirror reveals a hidden message: Seek the darkness below." }
        ],
        question: "I shine in the darkness but I am not the sun. I help travellers find their way. What am I?",
        answer: ["torch", "a torch", "lantern", "a lantern"],
        hint: "Explorers often carry me in dark places.",
        solved: false
    },
    {
        name: "Secret Dungeon",
        title: "The Mysterious Dungeon",
        description: "You descend into a dark dungeon. The walls hide the final secret of the ancient king.",
        objects: [
            { name: "⛓ Iron Chains", clue: "The chains hide a small golden emblem." },
            { name: "💀 Stone Statue", clue: "The statue points towards a hidden treasure door." },
            { name: "🧰 Wooden Chest", clue: "Inside the chest is a note: The treasure is close!" }
        ],
        question: "I have a lock but I am not a door. I protect precious things. What am I?",
        answer: ["chest", "a chest", "treasure chest", "a treasure chest"],
        hint: "The king used me to protect his gold.",
        solved: false
    }
];

let currentRoom = 0;
let score = 0;
let clues = 0;
let foundObjects = [];
let roomUnlocked = false;

function showScreen(id) {
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.remove("active");
    });

    document.getElementById(id).classList.add("active");
}

function startGame() {
    currentRoom = 0;
    score = 0;
    clues = 0;
    rooms.forEach(room => room.solved = false);

    showScreen("game");
    loadRoom();
}

function loadRoom() {
    const room = rooms[currentRoom];

    foundObjects = [];
    roomUnlocked = false;

    document.getElementById("roomName").textContent = room.name;
    document.getElementById("roomTitle").textContent = room.title;
    document.getElementById("roomDescription").textContent = room.description;

    document.getElementById("clueCount").textContent = clues;
    document.getElementById("score").textContent = score;

    document.getElementById("riddleBox").hidden = true;
    document.getElementById("nextButton").hidden = true;
    document.getElementById("answer").value = "";
    document.getElementById("hint").textContent = "";

    document.getElementById("message").textContent =
        "Explore carefully! Click the hidden objects to discover clues.";

    const objectArea = document.getElementById("objects");
    objectArea.innerHTML = "";

    room.objects.forEach((object, index) => {
        const button = document.createElement("button");

        button.className = "object";
        button.textContent = object.name;

        button.onclick = () => discoverObject(index);

        objectArea.appendChild(button);
    });
}

function discoverObject(index) {
    if (foundObjects.includes(index)) return;

    const room = rooms[currentRoom];
    const object = room.objects[index];

    foundObjects.push(index);
    clues++;
    score += 10;

    document.getElementById("clueCount").textContent = clues;
    document.getElementById("score").textContent = score;

    document.getElementById("message").textContent =
        "✨ You discovered: " + object.clue;

    const buttons = document.querySelectorAll(".object");
    buttons[index].disabled = true;
    buttons[index].textContent = "✓ " + object.name;

    if (foundObjects.length === room.objects.length) {
        document.getElementById("message").textContent =
            "Excellent! You discovered all the objects. Now solve the ancient riddle!";

        document.getElementById("riddleQuestion").textContent =
            room.question;

        document.getElementById("riddleBox").hidden = false;
    }
}

function checkAnswer() {
    const userAnswer = document.getElementById("answer")
        .value.trim().toLowerCase();

    if (!userAnswer) {
        document.getElementById("message").textContent =
            "Please enter your answer, brave explorer!";
        return;
    }

    const room = rooms[currentRoom];

    if (room.answer.includes(userAnswer)) {
        score += 50;
        room.solved = true;
        roomUnlocked = true;

        document.getElementById("score").textContent = score;

        document.getElementById("message").textContent =
            "🎉 Correct! You solved the ancient riddle. The next passage is unlocked!";

        document.getElementById("riddleBox").hidden = true;

        document.getElementById("nextButton").hidden = false;

        if (currentRoom === rooms.length - 1) {
            document.getElementById("nextButton").textContent =
                "🏆 Discover the Treasure";
        } else {
            document.getElementById("nextButton").textContent =
                "Enter Next Room ➜";
        }

    } else {
        document.getElementById("message").textContent =
            "❌ That is not the correct answer. Think carefully and try again!";
    }
}

function showHint() {
    document.getElementById("hint").textContent =
        "💡 Hint: " + rooms[currentRoom].hint;
}

function nextRoom() {
    if (!roomUnlocked) return;

    if (currentRoom < rooms.length - 1) {
        currentRoom++;
        loadRoom();
    } else {
        finishGame();
    }
}

function finishGame() {
    document.getElementById("finalScore").textContent = score;
    showScreen("treasure");
}

function restartGame() {
    startGame();
}
