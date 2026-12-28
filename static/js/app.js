// =====================================
// EDUPREDICT - NAVIGATION
// =====================================

const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");
const note = document.getElementById("sidebarNote");

const notes = {
    home: "Your Future<br>Our Prediction <span>♡</span>",
    about: "Learn Today,<br>Achieve Tomorrow <span>♡</span>",
    insights: "Better Insights...<br>Brighter Future <span>♡</span>",
    help: "Need Help?<br>We're here! <span>♡</span>"
};

function showPage(pageName) {
    const targetPage = document.getElementById(`page-${pageName}`);

    // Do not change the screen if the requested page does not exist.
    if (!targetPage) {
        return;
    }

    navLinks.forEach(link => {
        const isActive = link.dataset.page === pageName;

        link.classList.toggle("active", isActive);
        link.setAttribute("aria-current", isActive ? "page" : "false");
    });

    pages.forEach(page => {
        page.classList.toggle("active", page.id === `page-${pageName}`);
    });

    if (note && notes[pageName]) {
        note.innerHTML = notes[pageName];
    }

    // Start the selected page at its top.
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

navLinks.forEach(link => {
    link.addEventListener("click", () => {
        showPage(link.dataset.page);
    });
});


// =====================================
// DARK / LIGHT THEME
// =====================================

const themeToggle = document.getElementById("themeToggle");

function applyTheme(theme) {
    const isDark = theme === "dark";

    document.body.classList.toggle("dark", isDark);

    if (themeToggle) {
        themeToggle.setAttribute(
            "aria-label",
            isDark ? "Switch to light mode" : "Switch to dark mode"
        );
    }
}

// Load saved theme.
let savedTheme = "light";

try {
    savedTheme = localStorage.getItem("edupredict-theme") || "light";
} catch (error) {
    console.warn("Theme preference could not be loaded.");
}

applyTheme(savedTheme);

if (themeToggle) {
    themeToggle.addEventListener("click", () => {
        const newTheme = document.body.classList.contains("dark")
            ? "light"
            : "dark";

        applyTheme(newTheme);

        try {
            localStorage.setItem("edupredict-theme", newTheme);
        } catch (error) {
            console.warn("Theme preference could not be saved.");
        }
    });
}


// =====================================
// HELPER: UPDATE TEXT SAFELY
// =====================================

function updateText(elementId, value) {
    const element = document.getElementById(elementId);

    if (element && value !== undefined && value !== null) {
        element.textContent = value;
    }
}


// =====================================
// STUDENT PERFORMANCE PREDICTION
// =====================================

const form = document.getElementById("predictionForm");
const message = document.getElementById("formMessage");

if (form) {
    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const button = form.querySelector(".predict-btn");

        // Check the browser's built-in form validation.
        if (!form.checkValidity()) {
            form.reportValidity();
            return;
        }

        if (message) {
            message.textContent = "Calculating your prediction...";
            message.className = "form-message info-text";
        }

        if (button) {
            button.disabled = true;
            button.innerHTML =
                '<span><i class="fa-solid fa-spinner fa-spin"></i></span> Predicting...';
        }

        try {
            // Collect all 19 input values.
            const formData = new FormData(form);

            const data = Object.fromEntries(
                formData.entries()
            );

            // Send student details to the existing Flask API.
            const response = await fetch("/api/predict", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(data)
            });

            // Read the API response.
            const result = await response.json();

            if (!response.ok || !result.ok) {
                throw new Error(
                    result.message || "Prediction failed. Please try again."
                );
            }

            const predictedScore = Number(result.prediction);

            if (!Number.isFinite(predictedScore)) {
                throw new Error("The model returned an invalid prediction.");
            }

            const formattedScore = predictedScore.toFixed(2);

            // Update Home page score.
            updateText("scoreValue", formattedScore);

            // Update Insights page score.
            updateText("insightScore", formattedScore + " / 100");

            // Update quick insight message.
            let insightMessage;

            if (predictedScore >= 80) {
                insightMessage =
                    "Excellent progress! Keep following your study routine. 💜";
            } else if (predictedScore >= 60) {
                insightMessage =
                    "You are making progress. Keep practising consistently! 💜";
            } else {
                insightMessage =
                    "You can improve with a steady study plan and regular revision. 💜";
            }

            updateText("quickInsight", insightMessage);

            if (message) {
                message.textContent =
                    "Prediction completed successfully!";
                message.className = "form-message success-text";
            }

        } catch (error) {
            console.error("Prediction error:", error);

            if (message) {
                message.textContent =
                    error.message || "Something went wrong. Please try again.";

                message.className = "form-message error-text";
            }

        } finally {
            if (button) {
                button.disabled = false;
                button.innerHTML =
                    '<span><i class="fa-solid fa-wand-magic-sparkles"></i></span> Predict My Score <b>→</b>';
            }
        }
    });
}


// =====================================
// ML MODEL CONNECTION STATUS
// =====================================

async function checkModelStatus() {
    try {
        const response = await fetch("/api/model-status");

        if (!response.ok) {
            throw new Error("Unable to contact the model status API.");
        }

        const status = await response.json();

        // Update model name on Home page.
        const modelName =
            status.algorithm || "Linear Regression";

        updateText("modelName", modelName);
        updateText("insightModel", modelName);

        // Update metrics only when the API actually provides them.
        if (status.mae !== undefined && status.mae !== null) {
            updateText("maeValue", status.mae);
            updateText("insightMae", status.mae);
        }

        if (status.r2 !== undefined && status.r2 !== null) {
            updateText("r2Value", status.r2);
            updateText("insightR2", status.r2);
        }

        if (status.connected) {
            console.log("EduPredict ML Model Connected!");

            if (message && message.classList.contains("info-text")) {
                message.textContent = "";
            }
        } else {
            console.warn("ML model is not connected:", status.message);

            if (message) {
                message.textContent =
                    "Model connection error: " +
                    (status.message || "Please check the Flask server.");

                message.className = "form-message error-text";
            }
        }

    } catch (error) {
        console.error("Could not check model status:", error);
    }
}

// Check model connection when the page loads.
checkModelStatus();