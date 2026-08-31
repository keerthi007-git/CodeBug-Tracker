const BACKEND_URL = "http://localhost:3000";

const bugForm = document.getElementById("bugForm");
const bugList = document.getElementById("bugList");
const loading = document.getElementById("loading");
const errorMessage = document.getElementById("errorMessage");

let bugs = [];


// ==============================
// READ
// ==============================

async function loadBugs() {
  loading.textContent = "Loading bugs...";
  errorMessage.textContent = "";

  try {
    const response = await fetch(`${BACKEND_URL}/bugs`);

    if (!response.ok) {
      throw new Error("Failed to load bugs");
    }

    bugs = await response.json();

    displayBugs();

    loading.textContent = "";

  } catch (error) {
    loading.textContent = "";
    errorMessage.textContent =
      "Unable to connect to the backend.";

    console.error(error);
  }
}


// ==============================
// DISPLAY BUGS
// ==============================

function displayBugs() {

  bugList.innerHTML = "";

  if (bugs.length === 0) {
    bugList.innerHTML = "<p>No bugs recorded yet.</p>";
    return;
  }

  bugs.forEach((bug) => {

    const card = document.createElement("div");

    card.className = "bug-card";

    card.innerHTML = `
      <h3>${bug.title}</h3>

      <p>
        <strong>Error:</strong>
        ${bug.error}
      </p>

      <p>
        <strong>Solution:</strong>
        ${bug.solution}
      </p>

      <p>
        <strong>Technology:</strong>
        ${bug.technology}
      </p>

      <p>
        <strong>Date:</strong>
        ${bug.date}
      </p>

      <button
        class="edit-btn"
        onclick="editBug(${bug.id})"
      >
        Edit
      </button>

      <button
        class="delete-btn"
        onclick="deleteBug(${bug.id})"
      >
        Delete
      </button>
    `;

    bugList.appendChild(card);
  });
}


// ==============================
// CREATE
// ==============================

bugForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  const newBug = {
    title: document.getElementById("title").value,
    error: document.getElementById("error").value,
    solution: document.getElementById("solution").value,
    technology: document.getElementById("technology").value,
    date: document.getElementById("date").value
  };

  try {

    const response = await fetch(`${BACKEND_URL}/bugs`, {

      method: "POST",

      headers: {
        "Content-Type": "application/json"
      },

      body: JSON.stringify(newBug)

    });

    if (!response.ok) {
      throw new Error("Failed to create bug");
    }

    bugForm.reset();

    await loadBugs();

  } catch (error) {

    errorMessage.textContent =
      "Failed to add bug.";

    console.error(error);
  }
});


// ==============================
// UPDATE
// ==============================

async function editBug(id) {

  const bug = bugs.find((item) => item.id === id);

  if (!bug) {
    alert("Bug not found.");
    return;
  }

  const newTitle = prompt(
    "Enter new bug title:",
    bug.title
  );

  if (!newTitle) {
    return;
  }

  const updatedBug = {

    title: newTitle,

    error: bug.error,

    solution: bug.solution,

    technology: bug.technology,

    date: bug.date

  };

  try {

    const response = await fetch(
      `${BACKEND_URL}/bugs/${id}`,
      {
        method: "PUT",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify(updatedBug)
      }
    );

    if (!response.ok) {
      throw new Error("Failed to update bug");
    }

    await loadBugs();

  } catch (error) {

    errorMessage.textContent =
      "Failed to update bug.";

    console.error(error);
  }
}


// ==============================
// DELETE
// ==============================

async function deleteBug(id) {

  const confirmed = confirm(
    "Are you sure you want to delete this bug?"
  );

  if (!confirmed) {
    return;
  }

  try {

    const response = await fetch(
      `${BACKEND_URL}/bugs/${id}`,
      {
        method: "DELETE"
      }
    );

    if (!response.ok) {
      throw new Error("Failed to delete bug");
    }

    await loadBugs();

  } catch (error) {

    errorMessage.textContent =
      "Failed to delete bug.";

    console.error(error);
  }
}


// ==============================
// START APP

// ==============================

loadBugs();