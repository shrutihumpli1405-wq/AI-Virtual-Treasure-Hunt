
let x = 1;
let y = 1;
let clues = [];
let searchedRooms = [];

const rooms = {
    "1,1": {
        name: "Castle Entrance",
        decoration: "🏰",
        message: "Your adventure begins at the ancient castle!"
    },
    "1,0": {
        name: "Dark Corridor",
        decoration: "🕯️",
        message: "A mysterious corridor lies ahead."
    },
    "0,0": {
        name: "Ancient Library",
        decoration: "📚",
        clue: "Ancient Scroll",
        message: "Dusty books hide an ancient secret."
    },
    "2,0": {
        name: "Royal Armoury",
        decoration: "⚔️",
        clue: "Golden Sword",
        message: "You discover the weapons of ancient kings."
    },
    "0,1": {
        name: "Secret Chamber",
        decoration: "🗝️",
        clue: "Silver Key",
        message: "A secret chamber filled with mysterious objects."
    },
    "2,1": {
        name: "Royal Throne Room",
        decoration: "👑",
        clue: "Royal Crown",
        message: "The throne of the lost king stands before you."
    },
    "0,2": {
        name: "Ancient Dungeon",
        decoration: "⛓️",
        message: "An old dungeon. Something is hidden here."
    },
    "1,2": {
        name: "Mystery Hall",
        decoration: "🕯️",
        message: "Strange symbols cover the walls."
    },
    "2,2": {
        name: "Treasure Vault",
        decoration: "💎",
        message: "You have discovered the legendary treasure!"
    }
};

const riddles = [
    {
        question: "I have many pages but I am not a tree. I hold knowledge but cannot speak. What am I?",
        answer: "book"
    },
    {
        question: "I am made of metal and open doors, but I am not a handle. What am I?",
        answer: "key"
    },
    {
        question: "I sit on a king's head and shine like gold. What am I?",
        answer: "crown"
    }
];

let currentRiddle = 0;
let solved = [];

function getRoom() {
    return rooms[`${x},${y}`];
}

function updateScene() {
    const room = getRoom();

    document.getElementById("roomName").textContent = room.name;
    document.getElementById("decoration").textContent = room.decoration;
    document.getElementById("sceneMessage").textContent = room.message;

    document.getElementById("clueCount").textContent =
        `Clues: ${clues.length} / 4`;

    document.getElementById("inventory").textContent =
        clues.length ? clues.join(", ") : "No clues collected yet.";

    document.getElementById("journal").textContent =
        `You are exploring the ${room.name}. ${room.message}`;
}

function move(direction) {
    let newX = x;
    let newY = y;

    if (direction === "forward") newY--;
    if (direction === "backward") newY++;
    if (direction === "left") newX--;
    if (direction === "right") newX++;

    if (!rooms[`${newX},${newY}`]) {
        document.getElementById("aiMessage").textContent =
            "The castle walls block your path! Try another direction.";
        return;
    }

    x = newX;
    y = newY;

    updateScene();

    document.getElementById("aiMessage").textContent =
        `Welcome to the ${getRoom().name}. Explore carefully, brave adventurer!`;

    if (x === 2 && y === 2) {
        if (clues.length === 4) {
            document.getElementById("sceneMessage").textContent =
                "🏆 YOU FOUND THE LEGENDARY TREASURE!";
            document.getElementById("aiMessage").textContent =
                "Congratulations! You have solved the castle's mysteries!";
        } else {
            document.getElementById("aiMessage").textContent =
                "The treasure vault is here, but you need all four clues to claim the treasure!";
        }
    }
}

function searchRoom() {
    const room = getRoom();
    const position = `${x},${y}`;

    if (searchedRooms.includes(position)) {
        document.getElementById("aiMessage").textContent =
            "You have already searched this room.";
        return;
    }

    searchedRooms.push(position);

    if (room.clue) {
        clues.push(room.clue);

        document.getElementById("aiMessage").textContent =
            `✨ Amazing! You discovered: ${room.clue}`;

        updateScene();
    } else if (position === "2,2") {
        if (clues.length === 4) {
            document.getElementById("sceneMessage").textContent =
                "💎 THE TREASURE IS YOURS!";
            document.getElementById("aiMessage").textContent =
                "You have conquered the Lost Kingdom!";
            alert("🏆 CONGRATULATIONS! YOU FOUND THE TREASURE!");
        } else {
            document.getElementById("aiMessage").textContent =
                "The vault requires all four hidden clues. Keep exploring!";
        }
    } else {
        document.getElementById("aiMessage").textContent =
            "You found some mysterious symbols. Keep exploring!";
    }
}

function getAIHint() {
    let hint;

    if (clues.length === 0) {
        hint = "Begin your search in the Ancient Library or Royal Armoury. Hidden objects await!";
    } else if (clues.length === 1) {
        hint = "Good start! Explore the Secret Chamber and Royal Throne Room.";
    } else if (clues.length === 2) {
        hint = "Two clues found! There are still secrets in the remaining castle rooms.";
    } else if (clues.length === 3) {
        hint = "You are very close! Find the last hidden object before entering the vault.";
    } else {
        hint = "All four clues collected! Head to the Treasure Vault at the bottom-right of the castle.";
    }

    document.getElementById("aiMessage").textContent =
        "🤖 AI GUARDIAN: " + hint;
}

function solveRiddle() {
    if (solved.length === riddles.length) {
        document.getElementById("aiMessage").textContent =
            "You have solved all the ancient riddles!";
        return;
    }

    currentRiddle = solved.length;

    document.getElementById("riddleQuestion").textContent =
        riddles[currentRiddle].question;

    document.getElementById("answer").value = "";
    document.getElementById("result").textContent = "";

    document.getElementById("riddleModal").style.display = "flex";
}

function checkAnswer() {
    const answer = document.getElementById("answer")
        .value.trim().toLowerCase();

    if (answer === riddles[currentRiddle].answer) {
        solved.push(currentRiddle);

        document.getElementById("result").textContent =
            "✨ Correct! The ancient secret is revealed!";

        document.getElementById("aiMessage").textContent =
            "The Castle Guardian is impressed by your intelligence!";

        setTimeout(closeModal, 1200);
    } else {
        document.getElementById("result").textContent =
            "Incorrect! Think carefully and try again.";
    }
}

function closeModal() {
    document.getElementById("riddleModal").style.display = "none";
}

function restartGame() {
    x = 1;
    y = 1;
    clues = [];
    searchedRooms = [];
    solved = [];

    updateScene();

    document.getElementById("aiMessage").textContent =
        "A new adventure begins! Good luck, explorer!";
}

updateScene();
