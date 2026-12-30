
"use strict";

// ==========================================
// 1. STUDENT DATA AND DOM ELEMENTS
// ==========================================

let students = [];
let nextId = 1;

const studentForm = document.getElementById("studentForm");
const studentTable = document.getElementById("studentTable");

const formMessage = document.getElementById("formMessage");
const apiMessage = document.getElementById("apiMessage");
const recordMessage = document.getElementById("recordMessage");

const searchInput = document.getElementById("searchInput");
const courseFilter = document.getElementById("courseFilter");

const loadApiBtn = document.getElementById("loadApiBtn");
const showAllBtn = document.getElementById("showAllBtn");


// ==========================================
// 2. HELPER FUNCTION: DISPLAY MESSAGES
// Arrow function + Rest operator
// ==========================================

const showMessage = (element, ...messages) => {
    element.textContent = messages.join(" ");
};


// ==========================================
// 3. FORM SUBMISSION EVENT
// ==========================================

studentForm.addEventListener("submit", function (event) {

    // Prevent normal page submission/reload
    event.preventDefault();

    const firstName =
        document.getElementById("firstName").value.trim();

    const lastName =
        document.getElementById("lastName").value.trim();

    const dob = document.getElementById("dob").value;

    const gender =
        document.querySelector('input[name="gender"]:checked')?.value;

    const email =
        document.getElementById("email").value.trim();

    const phone =
        document.getElementById("phone").value.trim();

    const address =
        document.getElementById("address").value.trim();

    const course =
        document.getElementById("course").value;

    const year =
        document.getElementById("year").value;

    const previousSchool =
        document.getElementById("previousSchool").value.trim();


    // Extra validation
    if (
        !firstName ||
        !lastName ||
        !dob ||
        !gender ||
        !email ||
        !phone ||
        !address ||
        !course ||
        !year
    ) {
        showMessage(
            formMessage,
            "Please complete all required fields."
        );
        return;
    }

    // Do not allow a future date of birth
    if (dob > new Date().toISOString().slice(0, 10)) {
        showMessage(
            formMessage,
            "Date of birth cannot be in the future."
        );
        return;
    }

    // Search for duplicate email using find()
    const duplicateStudent = students.find(
        student => student.email.toLowerCase() === email.toLowerCase()
    );

    if (duplicateStudent) {
        showMessage(
            formMessage,
            "This email is already registered."
        );
        return;
    }

    // Destructuring practice
    const [givenName, ...remainingNameParts] =
        `${firstName} ${lastName}`.split(" ");

    const fullName = [givenName, ...remainingNameParts].join(" ");

    // Create student object
    const newStudent = {
        id: nextId++,
        name: fullName,
        email,
        phone,
        dob,
        gender,
        address,
        course,
        year,
        previousSchool,
        source: "Form"
    };

    // Spread operator creates a new array
    students = [...students, newStudent];

    // Reset form after successful registration
    studentForm.reset();

    showMessage(
        formMessage,
        `Registration successful! Welcome, ${fullName}.`
    );

    // Update dashboard and table
    displayStudents();
});


// ==========================================
// 4. DISPLAY STUDENTS DYNAMICALLY
// map() + filter() + DOM manipulation
// ==========================================

function displayStudents() {

    const searchTerm =
        searchInput.value.trim().toLowerCase();

    const selectedCourse = courseFilter.value;

    // filter(): search by name/email and filter by course
    const filteredStudents = students.filter(student => {

        const matchesSearch =
            student.name.toLowerCase().includes(searchTerm) ||
            student.email.toLowerCase().includes(searchTerm);

        const matchesCourse =
            selectedCourse === "All" ||
            student.course === selectedCourse;

        return matchesSearch && matchesCourse;
    });

    // Remove previous table rows
    studentTable.replaceChildren();

    // map(): convert each student into a table row
    const rows = filteredStudents.map(student => {

        // Destructuring object properties
        const { id, name, email, course, year } = student;

        const row = document.createElement("tr");

        const values = [name, email, course, year];

        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });

        // Create delete button
        const actionCell = document.createElement("td");
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.dataset.id = id;
        deleteButton.setAttribute(
            "aria-label",
            `Delete ${name}`
        );

        actionCell.appendChild(deleteButton);
        row.appendChild(actionCell);

        return row;
    });

    // Add the generated rows to the table
    rows.forEach(row => studentTable.appendChild(row));

    // reduce(): calculate statistics
    const total = students.reduce(
        count => count + 1,
        0
    );

    // Set counts from the full student list, not filtered results
    document.getElementById("totalStudents").textContent = total;

    // Set of course names gives the number of distinct courses
    const uniqueCourses = new Set(
        students.map(student => student.course)
    );

    document.getElementById("totalCourses").textContent =
        uniqueCourses.size;

    showMessage(
        recordMessage,
        `Showing ${filteredStudents.length} of ${students.length} student(s).`
    );

    if (filteredStudents.length === 0) {
        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No matching student records found.";
        cell.className = "empty";

        row.appendChild(cell);
        studentTable.appendChild(row);
    }
}


// ==========================================
// 5. SEARCH EVENT
// ==========================================

searchInput.addEventListener("input", () => {
    displayStudents();
});


// ==========================================
// 6. COURSE FILTER EVENT
// ==========================================

courseFilter.addEventListener("change", () => {
    displayStudents();
});


// ==========================================
// 7. DELETE BUTTON CLICK EVENT
// Event delegation + filter()
// ==========================================

studentTable.addEventListener("click", event => {

    const button = event.target.closest(".delete-btn");

    if (!button) {
        return;
    }

    const studentId = Number(button.dataset.id);

    // find(): get the student before deleting
    const studentToDelete = students.find(
        student => student.id === studentId
    );

    if (!studentToDelete) {
        return;
    }

    const confirmed = window.confirm(
        `Delete registration for ${studentToDelete.name}?`
    );

    if (!confirmed) {
        return;
    }

    // filter(): remove the selected student
    students = students.filter(
        student => student.id !== studentId
    );

    showMessage(
        formMessage,
        `${studentToDelete.name} was deleted.`
    );

    displayStudents();
});


// ==========================================
// 8. CLEAR FORM BUTTON EVENT
// ==========================================

studentForm.addEventListener("reset", () => {

    showMessage(formMessage, "Form cleared.");

    // Reset messages after the reset action
    searchInput.value = "";
    courseFilter.value = "All";
});


// ==========================================
// 9. SHOW ALL STUDENTS BUTTON EVENT
// ==========================================

showAllBtn.addEventListener("click", () => {

    searchInput.value = "";
    courseFilter.value = "All";

    displayStudents();

    showMessage(apiMessage, "Showing all registered students.");
});


// ==========================================
// 10. ASYNCHRONOUS FETCH API
// Promise + async/await + error handling
// ==========================================

async function loadApiStudents() {

    loadApiBtn.disabled = true;

    showMessage(apiMessage, "Loading sample students from API...");

    try {

        const response = await fetch(
            "https://jsonplaceholder.typicode.com/users"
        );

        // fetch() does not reject for HTTP errors such as 404
        if (!response.ok) {
            throw new Error(`HTTP error: ${response.status}`);
        }

        const users = await response.json();

        // map(): transform API users into student objects
        const apiStudents = users.map(user => ({
            id: nextId++,
            name: user.name,
            email: user.email,
            phone: user.phone,
            dob: "",
            gender: "Not provided",
            address: user.address
                ? `${user.address.city}`
                : "Not provided",
            course: ["BCA", "MCA", "BSc IT", "MBA"][
                (user.id - 1) % 4
            ],
            year: "First Year",
            previousSchool: "",
            source: "API"
        }));

        // Set of existing emails avoids duplicate records
        const existingEmails = new Set(
            students.map(student => student.email.toLowerCase())
        );

        const uniqueApiStudents = apiStudents.filter(
            student => !existingEmails.has(student.email.toLowerCase())
        );

        // Spread: combine the current records and API records
        students = [...students, ...uniqueApiStudents];

        showMessage(
            apiMessage,
            `${uniqueApiStudents.length} sample student(s) loaded successfully.`
        );

        displayStudents();

    } catch (error) {

        // Handle network or API errors
        console.error("API Error:", error);

        showMessage(
            apiMessage,
            "Unable to load API data. Check your internet connection and try again."
        );

    } finally {

        // Always re-enable the button
        loadApiBtn.disabled = false;
    }
}


// Button-click event for API loading
loadApiBtn.addEventListener("click", loadApiStudents);


// ==========================================
// 11. PROMISE PRACTICE
// ==========================================

function checkRegistrationReady() {

    return new Promise((resolve) => {
        resolve("Student Registration System is ready!");
    });
}

checkRegistrationReady()
    .then(message => console.log(message))
    .catch(error => console.error(error));


// ==========================================
// 12. INITIAL PAGE DISPLAY
// ==========================================

displayStudents();
