// Common message display function
function showMessage(element, message, color = "red") {
    if (!element) return;

    element.textContent = message;
    element.style.color = color;
    element.style.display = "block";
    element.style.visibility = "visible";
}
// CareerFit API Configuration

const API_BASE_URL =
    window.location.hostname === "localhost" ||
    window.location.hostname === "127.0.0.1"
        ? "http://localhost:5001"
        : "";



/* =========================
REGISTRATION
========================= */

const registerForm = document.getElementById("registerForm");

if (registerForm) {


registerForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name =
        document.getElementById("name").value;

    const email =
        document.getElementById("email").value;

    const password =
        document.getElementById("password").value;

    const education =
        document.getElementById("education").value;

    const cgpa =
        document.getElementById("cgpa").value;


    if (
        name === "" ||
        email === "" ||
        password === "" ||
        education === ""
    ) {

        alert("Please fill all required fields.");

        return;
    }


    alert(
        "Registration successful!\n\n" +
        "Welcome " + name
    );

    window.location.href = "login.html";

});
}


/* =========================
SKILL ASSESSMENT
========================= */

const skillForm = document.getElementById("skillForm");

if (skillForm) {





}

/* =========================
MY INTERESTS
========================= */

/* =====================================
   CAREERFIT - SAVE STUDENT INTERESTS
===================================== */

const interestForm =
    document.getElementById("interestForm");

if (interestForm) {

    const email = localStorage.getItem("studentEmail");

    const message =
        document.getElementById("interestError");

    const countDisplay =
        document.getElementById("interestSelectionCount");

    const limitMessage =
        document.getElementById("interestLimitMessage");

    const checkboxes = Array.from(
        interestForm.querySelectorAll('input[name="interest"]')
    );

    const MAX_INTERESTS = 5;

    // Restore previous browser selections
    const savedInterests = JSON.parse(
        localStorage.getItem("careerInterests") || "[]"
    );

    checkboxes.forEach(checkbox => {
        checkbox.checked =
            savedInterests.includes(checkbox.value);
    });

    function updateCount() {
        const count = checkboxes.filter(
            checkbox => checkbox.checked
        ).length;

        if (countDisplay) {
            countDisplay.textContent =
                `${count} of 5 interests selected`;
        }
    }

    updateCount();

    // Limit selection to five interests
    checkboxes.forEach(checkbox => {

        checkbox.addEventListener("change", function () {

            const count = checkboxes.filter(
                item => item.checked
            ).length;

            if (count > MAX_INTERESTS) {

                checkbox.checked = false;

                showMessage(
                    limitMessage,
                    "You can select a maximum of 5 interests."
                );

            } else if (limitMessage) {
                limitMessage.textContent = "";
            }

            updateCount();

        });

    });

    // Save interests to database
    interestForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (!email) {
            showMessage(message, "Please login again.");
            return;
        }

        const interests = checkboxes
            .filter(checkbox => checkbox.checked)
            .map(checkbox => checkbox.value);

        if (interests.length === 0) {
            showMessage(message, "Please select at least one interest.");
            return;
        }

        if (interests.length > MAX_INTERESTS) {
            showMessage(message, "Select a maximum of 5 interests.");
            return;
        }

        showMessage(message, "Saving your interests...", "orange");

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/interests`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        interests: interests
                    })
                }
            );

            const responseText = await response.text();

            let result = {};

            if (responseText.trim()) {
                try {
                    result = JSON.parse(responseText);
                } catch {
                    result = { message: responseText };
                }
            }

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to save interests."
                );
            }

            // Update browser storage after database success
            localStorage.setItem(
                "careerInterests",
                JSON.stringify(interests)
            );

            showMessage(
                message,
                "Interests saved successfully!",
                "green"
            );
            setTimeout(() => {
    if (message) message.textContent = "";
}, 3000);

        } catch (error) {

            showMessage(message, error.message);
            console.error("Interest saving error:", error);

        }

    });

}


/* =========================
CAREER RECOMMENDATION
========================= */

/* Dashboard button */

function goToDashboard() {

window.location.href =
    "dashboard.html";
}

/* =====================================
   CAREERFIT REGISTRATION
===================================== */

document.addEventListener("DOMContentLoaded", function () {

    const registerForm = document.getElementById("registerForm");

    if (registerForm) {

        registerForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const name = document.getElementById("name").value.trim();
            const email = document.getElementById("email").value.trim().toLowerCase();
            const password = document.getElementById("password").value;

            const message = document.getElementById("registerMessage");

            if (!name || !email || !password) {
                showMessage(message, "Please fill all required fields.");
                return;
            }

            try {

                showMessage(message, "Creating your account...", "orange");

                const response = await fetch(
                    `${API_BASE_URL}/api/auth/register`,
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            name: name,
                            email: email,
                            password: password
                        })
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Registration failed.");
                }

                showMessage(message, "Registration successful! Please login.", "green");

                registerForm.reset();

            } catch (error) {

                showMessage(message, error.message);
                console.error("Registration error:", error);

            }

        });

    }
});


const loginForm = document.getElementById("loginForm");

if (loginForm) {

    const message = document.getElementById("loginMessage");

    loginForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        message.style.display = "block";

        message.textContent = "Checking login...";
        message.style.color = "orange";

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/auth/login`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ email, password })
                }
            );

            const text = await response.text();
            const result = text ? JSON.parse(text) : {};

            if (!response.ok) {
                throw new Error(result.message || "Login failed.");
            }

            if (!text) {
                throw new Error("Server returned an empty response.");
            }

            localStorage.setItem("studentEmail", email);
            localStorage.setItem(
                "studentName",
                result.studentName || result.name || ""
            );

            message.textContent = "Login successful! Opening Dashboard...";
            message.style.color = "green";

            setTimeout(() => {
                window.location.href = "/dashboard.html";
            }, 2000);

        } catch (error) {
            message.textContent = error.message;
            message.style.color = "red";
            console.error(error);
        }

    });
}

// CareerFit Skill Assessment

document.addEventListener("DOMContentLoaded", function () {

    const skillForm = document.getElementById("skillForm");

    if (!skillForm) return;
    console.log("SKILLS FORM FOUND");

    skillForm.addEventListener("submit", async function (event) {

        event.preventDefault();
        console.log("SKILLS SUBMIT FIRED");

        const email = localStorage.getItem("studentEmail");
     //alert("Email used for Skills: " + email);
     
        const message = document.getElementById("skillMessage");
        console.log("Skill message element:", message);

Object.assign(message.style, {
    display: "block",
    visibility: "visible",
    opacity: "1",
    position: "static",
    background: "transparent",
    padding: "12px",
    textAlign: "center"
});
        if (!email) {
            message.textContent = "Please login again before saving your skills.";
            message.style.color = "red";
            return;
        }

     
const skills = {
    email: email,
    python: Number(document.getElementById("python").value),
    csharp: Number(document.getElementById("csharp").value),
    sql: Number(document.getElementById("sql").value),
    html: Number(document.getElementById("html").value),
    javascript: Number(document.getElementById("javascript").value),
    communication: Number(document.getElementById("communication").value),
    problemSolving: Number(document.getElementById("problemSolving").value),

    biology: Number(document.getElementById("biology").value),
    chemistry: Number(document.getElementById("chemistry").value),
    anatomy: Number(document.getElementById("anatomy").value),
    patientCare: Number(document.getElementById("patientCare").value),
    empathy: Number(document.getElementById("empathy").value),
    observation: Number(document.getElementById("observation").value),
    labSkills: Number(document.getElementById("labSkills").value)
};

//console.log("Email sent with skills:", skills.email);
        message.textContent = "Saving your skills...";

try {
    const response = await fetch(
        `${API_BASE_URL}/api/skills`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(skills)
        }
    );


            const result = await response.json();
            //alert(JSON.stringify(result));

            
if (!response.ok) {
    throw new Error(result.message || "Could not save skills.");
}

message.style.display = "block";
message.style.visibility = "visible";
message.style.color = "green";
message.textContent = "Skills saved successfully!";
console.log("Success message displayed");
console.log("Message visibility:", message.style.display);

} catch (error) {
    message.style.display = "block";
    message.style.visibility = "visible";
    message.style.color = "red";
    message.textContent = error.message;
    console.error("Skill saving error:", error);
}

    });
});




                                     

// CareerFit Profile

document.addEventListener("DOMContentLoaded", async function () {

    const profileForm = document.getElementById("profileForm");

    if (!profileForm) return;

    const email = localStorage.getItem("studentEmail");
    const message = document.getElementById("profileMessage");

    if (!email) {
        message.textContent = "Please login again.";
        message.style.color = "red";
        return;
    }

    document.getElementById("profileEmail").value = email;

    // Load existing profile details
    try {

        const response = await fetch(
            `${API_BASE_URL}/api/profile?email=` +
            encodeURIComponent(email)
        );

        if (response.ok) {

            const profile = await response.json();

            document.getElementById("profileName").value = profile.name;
            document.getElementById("profileEducation").value =
                profile.education || "";

            document.getElementById("profileCgpa").value =
                profile.cgpa ?? "";

        }

    } catch (error) {
        console.error("Profile loading error:", error);
    }

    // Update profile
    profileForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const name = document.getElementById("profileName").value.trim();
const education = document.getElementById("profileEducation").value.trim();
const cgpaInput = document.getElementById("profileCgpa").value.trim();

// Validate required fields
if (!name || !education) {
    message.style.color = "red";
    message.textContent = "Please enter your name and education.";
    return;
}

// Validate CGPA (10-point scale)
const cgpa = cgpaInput === "" ? null : Number(cgpaInput);

if (
    cgpa !== null &&
    (!Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10)
) {
    message.style.color = "red";
    message.textContent = "Please enter a valid CGPA between 0 and 10.";
    return;
}

        const profileData = {
            name: name,
            email: email,
            education: education,
            cgpa: cgpa
        };

        message.textContent = "Updating profile...";

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/profile`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(profileData)
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Profile update failed.");
            }

            localStorage.setItem("studentName", name);

            message.style.color = "green";
            message.textContent = "Profile updated successfully!";

        } catch (error) {

            message.style.color = "red";
            message.textContent = error.message;

            console.error(error);
        }

    });
});

/* =====================================
   CAREERFIT LOGIN - FINAL VERSION
===================================== */

function initializeCareerFitLogin() {

    const loginForm = document.getElementById("loginForm");

    if (!loginForm || loginForm.dataset.loginReady === "true") {
        return;
    }

    loginForm.dataset.loginReady = "true";

    const message = document.getElementById("loginMessage");

    function displayLoginMessage(text, color) {
        if (!message) return;

        message.textContent = text;
        message.style.color = color;
        message.style.display = "block";
        message.style.visibility = "visible";
    }

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email =
            document.getElementById("loginEmail").value.trim().toLowerCase();

        const password =
            document.getElementById("loginPassword").value;

        if (!email || !password) {
            displayLoginMessage(
                "Please enter your email and password.",
                "red"
            );
            return;
        }

        const button =
            loginForm.querySelector('button[type="submit"]');

        if (button) button.disabled = true;

        displayLoginMessage("Checking login details...", "orange");

        try {

            const response = await fetch(
                `${API_BASE_URL}/api/auth/login`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password
                    })
                }
            );

            const responseText = await response.text();

            let result = {};

            if (responseText.trim()) {
                try {
                    result = JSON.parse(responseText);
                } catch {
                    throw new Error("Invalid response from server.");
                }
            }

            if (!response.ok) {
                throw new Error(
                    result.message || "Invalid email or password."
                );
            }

            if (!responseText.trim()) {
                throw new Error(
                    "Server returned an empty login response."
                );
            }

            localStorage.setItem("studentEmail", email);

            localStorage.setItem(
                "studentName",
                result.studentName || result.name || ""
            );

            displayLoginMessage(
                "Login successful! Opening your dashboard...",
                "green"
            );

            setTimeout(function() {
                window.location.href = "/dashboard.html";
            }, 2000);

        } catch (error) {

            displayLoginMessage(error.message, "red");

            console.error("CareerFit Login Error:", error);

        } finally {

            if (button) button.disabled = false;

        }

    });

    console.log("CareerFit Login ready.");

}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeCareerFitLogin,
        { once: true }
    );
} else {
    initializeCareerFitLogin();
}

/* =====================================
   CAREERFIT CAREER RECOMMENDATIONS
===================================== */

async function loadCareerRecommendations() {

    const careerName = document.getElementById("careerName");

    if (!careerName) return;

    const email = localStorage.getItem("studentEmail");
    const matchScore = document.getElementById("matchScore");

    if (!email) {
        careerName.textContent = "Please login again.";
        return;
    }

    careerName.textContent = "Generating recommendations...";

    try {

        const response = await fetch(
            `${API_BASE_URL}/api/recommendations?email=` +
            encodeURIComponent(email)
        );

        const responseText = await response.text();
        const result = responseText ? JSON.parse(responseText) : {};

        if (!response.ok) {
            throw new Error(result.message || "Unable to load recommendations.");
        }

        const recommendations = result.recommendations || [];

        console.log("Career recommendations:", recommendations);

        if (recommendations.length === 0) {
            careerName.textContent = "No recommendations found.";
            return;
        }

        // Best career match
        const bestCareer = recommendations[0];

        careerName.textContent = bestCareer.career;

        if (matchScore) {
            matchScore.textContent = bestCareer.matchPercentage + "%";
        }

        // Display skills and interests
        function showItems(id, items, emptyMessage) {

            const container = document.getElementById(id);

            if (!container) return;

            container.replaceChildren();

            if (!Array.isArray(items) || items.length === 0) {
                container.textContent = emptyMessage;
                return;
            }

            items.forEach(item => {
                const span = document.createElement("span");
                span.textContent = item;
                container.appendChild(span);
            });
        }
console.log("ALL STRONG SKILLS:", result.strongSkills);
console.log("ALL WEAK SKILLS:", result.weakSkills);
console.log("ALL SKILL RATINGS:", result);
        showItems("strongSkills", result.strongSkills,
            "No strong skills found yet.");

        showItems("weakSkills", result.weakSkills,
            "No skills to improve yet.");

        showItems("userInterests", result.interests,
            "No interests selected.");

        // Display alternative careers
        const otherCareerList =
            document.getElementById("otherCareerList");

        if (otherCareerList) {

            otherCareerList.replaceChildren();

            if (recommendations.length > 1) {

                recommendations.slice(1).forEach(career => {

                    const card = document.createElement("div");
                    card.className = "career-option-card";

                    const heading = document.createElement("h4");
                    heading.textContent = career.career;

                    const description = document.createElement("p");
                    description.textContent = career.description || "";

                    const percentage = document.createElement("p");
                    percentage.textContent =
                        "Match: " + career.matchPercentage + "%";

                    card.append(heading, description, percentage);
                    otherCareerList.appendChild(card);

                });

            } else {
                otherCareerList.textContent =
                    "No alternative career recommendations available.";
            }
        }

    } catch (error) {

        careerName.textContent = error.message;
        console.error("Recommendation error:", error);

    }
}

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        loadCareerRecommendations,
        { once: true }
    );
} else {
    loadCareerRecommendations();
}
// CareerFit Logout

const logoutLink = document.getElementById("logoutLink");

if (logoutLink) {

    logoutLink.addEventListener("click", function(event) {

        event.preventDefault();

        localStorage.removeItem("studentEmail");
        localStorage.removeItem("studentName");

        window.location.href = "/login.html";

    });

}



/* =====================================
   CAREERFIT PROFILE PICTURE
===================================== */

function initializeProfilePhoto() {

    const input = document.getElementById("profilePhotoInput");
    const preview = document.getElementById("profilePhotoPreview");
    const placeholder = document.getElementById("profilePhotoPlaceholder");
    const message = document.getElementById("profilePhotoMessage");
    const removeButton =
        document.getElementById("removeProfilePhotoBtn");

    if (!input || input.dataset.ready === "true") return;

    input.dataset.ready = "true";

    const email = localStorage.getItem("studentEmail") || "guest";
    const storageKey = "careerFitProfilePhoto_" + email.toLowerCase();

    function showPhoto(photo) {
        preview.src = photo;
        preview.hidden = false;
        placeholder.hidden = true;
    }

    // Load previously saved picture
    try {
        const savedPhoto = localStorage.getItem(storageKey);

        if (savedPhoto) {
            showPhoto(savedPhoto);
        }
    } catch (error) {
        message.textContent = "Unable to load saved picture.";
    }

    // Upload and preview picture
    input.addEventListener("change", function () {

        const file = input.files[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            message.textContent =
                "Please choose a JPG, PNG or WebP image.";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            message.textContent =
                "Please select an image smaller than 5 MB.";
            input.value = "";
            return;
        }

        const reader = new FileReader();

        reader.onload = function () {

            const image = new Image();

            image.onload = function () {

                const maxSize = 500;

                const scale = Math.min(
                    1,
                    maxSize / Math.max(image.width, image.height)
                );

                const canvas = document.createElement("canvas");

                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);

                const context = canvas.getContext("2d");

                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, canvas.width, canvas.height);

                context.drawImage(
                    image,
                    0,
                    0,
                    canvas.width,
                    canvas.height
                );

                const compressedPhoto =
                    canvas.toDataURL("image/jpeg", 0.82);

                try {

                    localStorage.setItem(
                        storageKey,
                        compressedPhoto
                    );

                    showPhoto(compressedPhoto);

                    message.textContent =
                        "Profile picture saved successfully!";

                    message.style.color = "green";

                } catch (error) {

                    message.textContent =
                        "Storage is full. Remove an older picture and try again.";

                    message.style.color = "red";
                }
            };

            image.onerror = function () {
                message.textContent = "Unable to read this image.";
            };

            image.src = reader.result;
        };

        reader.onerror = function () {
            message.textContent = "Unable to upload this image.";
        };

        reader.readAsDataURL(file);

    });

    // Remove picture
    removeButton.addEventListener("click", function () {

        localStorage.removeItem(storageKey);

        preview.src = "";
        preview.hidden = true;
        placeholder.hidden = false;

        input.value = "";

        message.textContent = "Profile picture removed.";
        message.style.color = "green";
    });
}

if (document.readyState === "loading") {

    document.addEventListener(
        "DOMContentLoaded",
        initializeProfilePhoto,
        { once: true }
    );

} else {

    initializeProfilePhoto();

}
