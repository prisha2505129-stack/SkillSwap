// Ensure alert works smoothly across both normal tabs and sandboxed iframes
const _nativeAlert = window.alert;
window.alert = function(msg) {
    // Show on-screen toast for instant visual feedback
    const toast = document.createElement("div");
    toast.className = "toast-notice";
    toast.textContent = msg;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.style.transition = "opacity 0.4s";
        toast.style.opacity = "0";
        setTimeout(() => toast.remove(), 400);
    }, 3000);

    try {
        _nativeAlert.call(window, msg);
    } catch (e) {
        // Fallback for sandboxed iframes where alert is restricted
    }
};

// Sample student database
let students = [

    {
        name: "Rahul Kumar",
        college: "ABC Engineering College",
        teach: ["Java", "Python", "Data Structures"],
        learn: ["UI/UX", "Figma"],
        level: "Advanced",
        rating: 4.8
    },

    {
        name: "Priya Sharma",
        college: "XYZ University",
        teach: ["UI/UX", "Figma", "Photoshop"],
        learn: ["Java", "Python"],
        level: "Intermediate",
        rating: 4.9
    },

    {
        name: "Arun Kumar",
        college: "ABC Engineering College",
        teach: ["Web Development", "HTML", "CSS", "JavaScript"],
        learn: ["Machine Learning"],
        level: "Advanced",
        rating: 4.7
    },

    {
        name: "Sneha R",
        college: "XYZ University",
        teach: ["Machine Learning", "Python"],
        learn: ["Web Development"],
        level: "Intermediate",
        rating: 4.6
    }

];


// Display students
function displayStudents(list = students) {

    const container = document.getElementById("studentList");
    if (!container) return;

    container.innerHTML = "";

    if (list.length === 0) {

        container.innerHTML =
            "<p style='grid-column: 1/-1; color: #666;'>No matching students found.</p>";

        return;
    }


    list.forEach(student => {

        const match = calculateMatch(student);

        const skills = student.teach
            .map(skill => `<span class="skill">${skill}</span>`)
            .join("");


        container.innerHTML += `

            <div class="student-card">

                <div class="avatar">
                    ${student.name.charAt(0)}
                </div>

                <h3>${student.name}</h3>

                <p>🏫 ${student.college}</p>

                <p>📚 ${student.level}</p>

                <p>⭐ ${student.rating}</p>

                <p><strong>Can teach:</strong></p>

                <div class="skills">
                    ${skills}
                </div>

                <div class="match">
                    🤖 ${match}% Skill Match
                </div>

                <button
                    class="request-btn"
                    onclick="sendRequest('${student.name}')">

                    🔄 Exchange Skills

                </button>

            </div>

        `;

    });

}


// Calculate skill compatibility
function calculateMatch(student) {

    const mySkills =
        JSON.parse(localStorage.getItem("teachSkills")) || [];

    const myLearning =
        JSON.parse(localStorage.getItem("learnSkills")) || [];


    if (myLearning.length === 0) {
        return Math.floor(Math.random() * 20) + 70;
    }


    let matched = 0;

    student.teach.forEach(skill => {

        myLearning.forEach(wanted => {

            if (
                skill.toLowerCase().trim()
                === wanted.toLowerCase().trim()
            ) {
                matched++;
            }

        });

    });


    let percentage =
        Math.round((matched / myLearning.length) * 100);


    return Math.min(percentage, 100);
}


// Search students
function searchStudents() {

    const searchInput = document.getElementById("searchInput");
    if (!searchInput) return;

    const search =
        searchInput
        .value
        .toLowerCase();


    const filtered = students.filter(student => {

        return (

            student.name.toLowerCase().includes(search) ||

            student.college.toLowerCase().includes(search) ||

            student.teach.some(skill =>
                skill.toLowerCase().includes(search)
            )

        );

    });


    displayStudents(filtered);

}


// Send exchange request
function sendRequest(name) {

    alert(
        "Skill exchange request sent to " +
        name +
        " 🤝"
    );


    let points =
        parseInt(
            localStorage.getItem("points") || "100"
        );


    points += 5;

    localStorage.setItem("points", points);

    const pointsElem = document.getElementById("points");
    if (pointsElem) {
        pointsElem.innerText = points;
    }

}


// Create student profile
function createProfile() {

    const name =
        document.getElementById("studentName").value;

    const college =
        document.getElementById("college").value;

    const teach =
        document.getElementById("teachSkills").value
        .split(",")
        .map(skill => skill.trim())
        .filter(skill => skill !== "");


    const learn =
        document.getElementById("learnSkills").value
        .split(",")
        .map(skill => skill.trim())
        .filter(skill => skill !== "");


    const level =
        document.getElementById("skillLevel").value;


    if (!name || teach.length === 0 || learn.length === 0) {

        alert(
            "Please enter your name and skills."
        );

        return;
    }


    localStorage.setItem(
        "studentName",
        name
    );

    localStorage.setItem(
        "teachSkills",
        JSON.stringify(teach)
    );

    localStorage.setItem(
        "learnSkills",
        JSON.stringify(learn)
    );


    students.push({

        name: name,

        college: college || "Student",

        teach: teach,

        learn: learn,

        level: level,

        rating: 5.0

    });


    alert(
        "Profile created successfully! 🎉"
    );


    displayStudents();

    scrollToDiscover();

}


// Login placeholder
function showLogin() {

    alert(
        "Login system will be connected with Firebase."
    );

}


// Scroll to discover section
function scrollToDiscover() {

    const discoverElem = document.getElementById("discover");
    if (discoverElem) {
        discoverElem.scrollIntoView({
            behavior: "smooth"
        });
    }

}


// Load saved points
window.onload = function() {

    const points =
        localStorage.getItem("points") || 100;

    const pointsElem = document.getElementById("points");
    if (pointsElem) {
        pointsElem.innerText = points;
    }

    displayStudents();

};

if (document.readyState === "complete" || document.readyState === "interactive") {
    window.onload();
}
