let polls = JSON.parse(localStorage.getItem("votecastPolls")) || [];
let users = JSON.parse(localStorage.getItem("votecastUsers")) || [];
let currentUser = JSON.parse(localStorage.getItem("votecastCurrentUser")) || null;

// Signup Function
function signupUser() {
  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value.trim();

  if (!name || !email || !password) {
    alert("Please fill all signup fields.");
    return;
  }

  const userExists = users.find(user => user.email === email);

  if (userExists) {
    alert("This email is already registered. Please login.");
    return;
  }

  const newUser = {
    name: name,
    email: email,
    password: password
  };

  users.push(newUser);
  localStorage.setItem("votecastUsers", JSON.stringify(users));

  alert("Signup successful. Please login now.");

  document.getElementById("signupName").value = "";
  document.getElementById("signupEmail").value = "";
  document.getElementById("signupPassword").value = "";

  window.location.href = "#login";
}

// Login Function
function loginUser() {
  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value.trim();

  if (!email || !password) {
    alert("Please enter email and password.");
    return;
  }

  const foundUser = users.find(user => user.email === email && user.password === password);

  if (!foundUser) {
    alert("Invalid email or password.");
    return;
  }

  currentUser = foundUser;
  localStorage.setItem("votecastCurrentUser", JSON.stringify(currentUser));

  document.getElementById("loginEmail").value = "";
  document.getElementById("loginPassword").value = "";

  updateLoginStatus();

  alert("Login successful. Welcome to VoteCast!");
  window.location.href = "#create-poll";
}

// Logout Function
function logoutUser() {
  currentUser = null;
  localStorage.removeItem("votecastCurrentUser");

  updateLoginStatus();

  alert("You have been logged out.");
  window.location.href = "#home";
}

// Login Status Function
function updateLoginStatus() {
  const loginStatus = document.getElementById("loginStatus");

  if (!loginStatus) return;

  if (currentUser) {
    loginStatus.innerHTML = `Logged in as <strong>${currentUser.name}</strong>`;
  } else {
    loginStatus.innerHTML = "Not logged in.";
  }
}

// Create Poll Function
function createPoll() {
  if (!currentUser) {
    alert("Please login first to create a poll.");
    window.location.href = "#login";
    return;
  }

  const question = document.getElementById("pollQuestion").value.trim();
  const option1 = document.getElementById("option1").value.trim();
  const option2 = document.getElementById("option2").value.trim();
  const option3 = document.getElementById("option3").value.trim();
  const option4 = document.getElementById("option4").value.trim();
  const startTime = document.getElementById("startTime").value;
  const endTime = document.getElementById("endTime").value;

  if (!question || !option1 || !option2 || !option3 || !option4 || !startTime || !endTime) {
    alert("Please fill all fields. Four options are mandatory.");
    return;
  }

  if (new Date(startTime) >= new Date(endTime)) {
    alert("Poll end time must be after poll start time.");
    return;
  }

  const poll = {
    id: Date.now(),
    question: question,
    options: [
      { text: option1, votes: 0 },
      { text: option2, votes: 0 },
      { text: option3, votes: 0 },
      { text: option4, votes: 0 }
    ],
    startTime: startTime,
    endTime: endTime,
    createdBy: currentUser.email,
    createdByName: currentUser.name,
    voters: []
  };

  polls.push(poll);
  localStorage.setItem("votecastPolls", JSON.stringify(polls));

  clearForm();
  displayPolls();

  alert("Poll created successfully.");
  window.location.href = "#view-polls";
}

// Clear Form Function
function clearForm() {
  document.getElementById("pollQuestion").value = "";
  document.getElementById("option1").value = "";
  document.getElementById("option2").value = "";
  document.getElementById("option3").value = "";
  document.getElementById("option4").value = "";
  document.getElementById("startTime").value = "";
  document.getElementById("endTime").value = "";
}

// Poll Status Function
function getPollStatus(poll) {
  const now = new Date();
  const start = new Date(poll.startTime);
  const end = new Date(poll.endTime);

  if (now < start) {
    return "Upcoming";
  } else if (now >= start && now <= end) {
    return "Active";
  } else {
    return "Ended";
  }
}

// Display Polls Function
function displayPolls() {
  const pollContainer = document.getElementById("pollContainer");
  pollContainer.innerHTML = "";

  if (polls.length === 0) {
    pollContainer.innerHTML = `
      <p class="section-text">No polls created yet. Create your first poll now.</p>
    `;
    return;
  }

  polls.forEach((poll) => {
    const status = getPollStatus(poll);
    const statusClass = status.toLowerCase();

    const pollCard = document.createElement("div");
    pollCard.className = "poll-card";

    let optionsHTML = "";

    poll.options.forEach((option, index) => {
      optionsHTML += `
        <button 
          class="option-btn"
          onclick="votePoll(${poll.id}, ${index})"
          ${status !== "Active" ? "disabled" : ""}
        >
          ${option.text} - ${option.votes} votes
        </button>
      `;
    });

    pollCard.innerHTML = `
      <span class="status ${statusClass}">${status}</span>

      <h3>${poll.question}</h3>

      <div class="poll-time">
        <strong>Created By:</strong> ${poll.createdByName} <br>
        <strong>Start:</strong> ${formatDate(poll.startTime)} <br>
        <strong>End:</strong> ${formatDate(poll.endTime)}
      </div>

      ${optionsHTML}

      <div class="result">
        Total Votes: ${getTotalVotes(poll)}
      </div>

      <button class="delete-btn" onclick="deletePoll(${poll.id})">
        Delete Poll
      </button>
    `;

    pollContainer.appendChild(pollCard);
  });
}

// Vote Poll Function
function votePoll(pollId, optionIndex) {
  if (!currentUser) {
    alert("Please login first to vote.");
    window.location.href = "#login";
    return;
  }

  const poll = polls.find((p) => p.id === pollId);

  if (!poll) return;

  const status = getPollStatus(poll);

  if (status !== "Active") {
    alert("Voting is allowed only when the poll is active.");
    return;
  }

  if (poll.voters.includes(currentUser.email)) {
    alert("You have already voted in this poll.");
    return;
  }

  poll.options[optionIndex].votes++;
  poll.voters.push(currentUser.email);

  localStorage.setItem("votecastPolls", JSON.stringify(polls));

  displayPolls();
}

// Delete Poll Function
function deletePoll(pollId) {
  if (!currentUser) {
    alert("Please login first to delete a poll.");
    window.location.href = "#login";
    return;
  }

  const poll = polls.find((p) => p.id === pollId);

  if (!poll) return;

  if (poll.createdBy !== currentUser.email) {
    alert("You can delete only the polls created by you.");
    return;
  }

  const confirmDelete = confirm("Are you sure you want to delete this poll?");

  if (confirmDelete) {
    polls = polls.filter((poll) => poll.id !== pollId);
    localStorage.setItem("votecastPolls", JSON.stringify(polls));
    displayPolls();
  }
}

// Total Votes Function
function getTotalVotes(poll) {
  return poll.options.reduce((total, option) => total + option.votes, 0);
}

// Date Format Function
function formatDate(dateValue) {
  const date = new Date(dateValue);
  return date.toLocaleString();
}

// Refresh poll status every 30 seconds
setInterval(displayPolls, 30000);

updateLoginStatus();
displayPolls();