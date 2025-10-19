const io = require("socket.io")(3001, {
  cors: { origin: "*" }
});

let leaderboard = [];
const questions = [
  { question: "What is 2 + 2?", options: ["1","2","3","4"], answer: "4" },
  { question: "Capital of India?", options: ["Delhi","Mumbai","Kolkata","Chennai"], answer: "Delhi" },
  { question: "What is 5 x 6?", options: ["11","30","56","60"], answer: "30" },
  { question: "Which language is used for web?", options: ["Python","HTML","C++","Java"], answer: "HTML" },
  { question: "Who wrote Hamlet?", options: ["Shakespeare","Dickens","Tolkien","Rowling"], answer: "Shakespeare" }
];

// Keep track of each player’s current question
let playerQuestions = {};

io.on("connection", (socket) => {
  console.log("New player connected:", socket.id);

  socket.on("join", (name) => {
    leaderboard.push({ id: socket.id, name, score: 0 });
    io.emit("leaderboard", leaderboard);

    // Pick a random question for this player
    const randomIndex = Math.floor(Math.random() * questions.length);
    playerQuestions[socket.id] = randomIndex;
    socket.emit("question", questions[randomIndex]);
  });

  socket.on("answer", ({ answer }) => {
    const player = leaderboard.find(p => p.id === socket.id);
    if (!player) return;

    // Get current question index
    const qIndex = playerQuestions[socket.id];
    const currentQuestion = questions[qIndex];

    if (answer === currentQuestion.answer) {
      player.score += 1;
    }

    io.emit("leaderboard", leaderboard);

    // Pick next random question for this player
    const nextIndex = Math.floor(Math.random() * questions.length);
    playerQuestions[socket.id] = nextIndex;
    socket.emit("question", questions[nextIndex]);
  });

  socket.on("disconnect", () => {
    leaderboard = leaderboard.filter(p => p.id !== socket.id);
    delete playerQuestions[socket.id];
    io.emit("leaderboard", leaderboard);
    console.log("Player disconnected:", socket.id);
  });
});

console.log("Server running on port 3001");
