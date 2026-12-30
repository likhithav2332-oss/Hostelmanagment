
// =====================================
// HOSTEL MANAGEMENT SYSTEM
// =====================================

// DEMO LOGIN DETAILS
const accounts = {
    admin: {
        username: "admin",
        password: "admin123",
        name: "Hostel Administrator"
    },
    student: {
        username: "student",
        password: "student123",
        name: "Rahul"
    }
};

let currentRole = "";
let currentUser = "";

// =====================================
// INITIAL DATA
// =====================================

function loadData(key, fallback) {
    try {
        const saved = localStorage.getItem(key);
        return saved ? JSON.parse(saved) : fallback;
    } catch {
        return fallback;
    }
}

let rooms = loadData("hostelRooms", [
    { id: 1, number: "B101", gender: "Boys", capacity: 3 },
    { id: 2, number: "B102", gender: "Boys", capacity: 2 },
    { id: 3, number: "G101", gender: "Girls", capacity: 3 },
    { id: 4, number: "G102", gender: "Girls", capacity: 2 }
]);

let students = loadData("hostelStudents", [
    {
        id: 1,
        name: "Rahul",
        email: "rahul@gmail.com",
        phone: "9876543210",
        gender: "Boys",
        roomId: 1
    },
    {
        id: 2,
        name: "Priya",
        email: "priya@gmail.com",
        phone: "9876543211",
        gender: "Girls",
        roomId: 3
    }
]);

let fees = loadData("hostelFees", [
    { id: 1, studentId: 1, amount: 5000, status: "Pending" },
    { id: 2, studentId: 2, amount: 5000, status: "Paid" }
]);

let complaints = loadData("hostelComplaints", []);
let visitors = loadData("hostelVisitors", []);

let announcements = loadData("hostelAnnouncements", [
    {
        id: 1,
        title: "Welcome to Hostel",
        text: "Welcome to our hostel management portal!",
        date: new Date().toLocaleDateString()
    }
]);

function saveData() {
    localStorage.setItem("hostelRooms", JSON.stringify(rooms));
    localStorage.setItem("hostelStudents", JSON.stringify(students));
    localStorage.setItem("hostelFees", JSON.stringify(fees));
    localStorage.setItem("hostelComplaints", JSON.stringify(complaints));
    localStorage.setItem("hostelVisitors", JSON.stringify(visitors));
    localStorage.setItem("hostelAnnouncements", JSON.stringify(announcements));
}

// Escape user-entered content before displaying it as HTML.
function safe(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

function getRoom(roomId) {
    return rooms.find(room => room.id === Number(roomId));
}

function getStudent(studentId) {
    return students.find(student => student.id === Number(studentId));
}

function occupiedBeds(roomId) {
    return students.filter(s => Number(s.roomId) === Number(roomId)).length;
}

function roomAvailable(room) {
    return room.capacity - occupiedBeds(room.id);
}

function studentAccount() {
    return students.find(s => s.name.toLowerCase() ===
        currentUser.toLowerCase());
}

// =====================================
// LOGIN
// =====================================

document.getElementById("loginForm").addEventListener("submit", e => {
    e.preventDefault();

    const role = document.getElementById("role").value;
    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    const account = accounts[role];

    if (username === account.username &&
        password === account.password) {

        currentRole = role;
        currentUser = account.name === "Rahul"
            ? "Rahul" : account.name;

        document.getElementById("loginPage").classList.add("hidden");
        document.getElementById("app").classList.remove("hidden");

        document.getElementById("welcomeUser").textContent =
            "Welcome, " + currentUser;

        document.querySelectorAll(".admin-only").forEach(el => {
            el.classList.toggle("hidden", role !== "admin");
        });

        document.querySelectorAll(".student-only").forEach(el => {
            el.classList.toggle("hidden", role !== "student");
        });

        document.querySelectorAll(".sidebar nav button").forEach(btn => {
            const adminOnly = btn.classList.contains("admin-only");
            const studentOnly = btn.classList.contains("student-only");

            btn.classList.toggle("hidden",
                (adminOnly && role !== "admin") ||
                (studentOnly && role !== "student"));
        });

        showSection("dashboard");
        renderAll();

    } else {
        document.getElementById("loginError").textContent =
            "Invalid username or password!";
    }
});

// =====================================
// LOGOUT
// =====================================

document.getElementById("logoutBtn").addEventListener("click", () => {
    currentRole = "";
    currentUser = "";

    document.getElementById("app").classList.add("hidden");
    document.getElementById("loginPage").classList.remove("hidden");

    document.getElementById("loginForm").reset();
    document.getElementById("loginError").textContent = "";
});

// =====================================
// NAVIGATION
// =====================================

function showSection(sectionName) {
    document.querySelectorAll(".section").forEach(section => {
        section.classList.add("hidden");
    });

    document.getElementById(sectionName).classList.remove("hidden");

    document.getElementById("pageTitle").textContent =
        sectionName.charAt(0).toUpperCase() + sectionName.slice(1);

    renderAll();
}

document.querySelectorAll(".sidebar nav button").forEach(button => {
    button.addEventListener("click", () => {
        showSection(button.dataset.section);
    });
});

// =====================================
// DASHBOARD
// =====================================

function renderDashboard() {
    document.getElementById("totalStudents").textContent =
        students.length;

    document.getElementById("totalRooms").textContent =
        rooms.length;

    document.getElementById("availableBeds").textContent =
        rooms.reduce((sum, room) => sum + roomAvailable(room), 0);

    document.getElementById("pendingFees").textContent =
        fees.filter(f => f.status === "Pending").length;

    document.getElementById("dashboardAnnouncements").innerHTML =
        announcements.slice().reverse().slice(0, 3).map(a => `
            <div class="item-card">
                <h3>${safe(a.title)}</h3>
                <p>${safe(a.text)}</p>
                <small>${safe(a.date)}</small>
            </div>
        `).join("") || "<p>No announcements yet.</p>";
}

// =====================================
// STUDENT MANAGEMENT
// =====================================

function renderRoomOptions(selected = "") {
    const select = document.getElementById("studentRoom");
    const gender = document.getElementById("studentGender").value;

    select.innerHTML = '<option value="">Select Room</option>';

    rooms.filter(room =>
        (!gender || room.gender === gender) &&
        (roomAvailable(room) > 0 || room.id === Number(selected))
    ).forEach(room => {
        select.innerHTML += `
            <option value="${room.id}"
                ${room.id === Number(selected) ? "selected" : ""}>
                ${safe(room.number)} (${room.gender}) -
                ${roomAvailable(room)} beds available
            </option>
        `;
    });
}

document.getElementById("studentGender").addEventListener("change", () => {
    renderRoomOptions();
});

function renderStudents() {
    const search = document.getElementById("studentSearch").value
        .toLowerCase();

    const filtered = students.filter(s =>
        [s.name, s.email, s.phone].some(value =>
            value.toLowerCase().includes(search))
    );

    document.getElementById("studentTable").innerHTML =
        filtered.map(s => {
            const room = getRoom(s.roomId);

            return `
                <tr>
                    <td>${safe(s.name)}</td>
                    <td>${safe(s.email)}</td>
                    <td>${safe(s.phone)}</td>
                    <td>${safe(s.gender)}</td>
                    <td>${room ? safe(room.number) : "Not allocated"}</td>
                    <td>
                        <button data-edit="${s.id}">Edit</button>
                        <button class="delete"
                            data-delete-student="${s.id}">Delete</button>
                    </td>
                </tr>
            `;
        }).join("") || '<tr><td colspan="6">No students found</td></tr>';

    renderRoomOptions();
}

document.getElementById("studentSearch").addEventListener("input",
    renderStudents);

document.getElementById("studentForm").addEventListener("submit", e => {
    e.preventDefault();

    const editId = document.getElementById("editStudentId").value;
    const roomId = Number(document.getElementById("studentRoom").value);

    if (!roomId) {
        alert("Please select a room.");
        return;
    }

    const data = {
        name: document.getElementById("studentName").value.trim(),
        email: document.getElementById("studentEmail").value.trim(),
        phone: document.getElementById("studentPhone").value.trim(),
        gender: document.getElementById("studentGender").value,
        roomId
    };

    const room = getRoom(roomId);
    const oldStudent = students.find(s => s.id === Number(editId));

    if (!room || room.gender !== data.gender) {
        alert("Select a room from the matching hostel.");
        return;
    }

    if (students.some(s =>
        s.email.toLowerCase() === data.email.toLowerCase() &&
        s.id !== Number(editId))) {
        alert("This email is already registered.");
        return;
    }

    if (roomAvailable(room) <= 0 &&
        (!oldStudent || oldStudent.roomId !== roomId)) {
        alert("This room is full.");
        return;
    }

    if (editId) {
        students = students.map(s =>
            s.id === Number(editId) ? { ...s, ...data } : s
        );
    } else {
        students.push({
            id: Date.now(),
            ...data
        });

        fees.push({
            id: Date.now() + 1,
            studentId: students[students.length - 1].id,
            amount: 5000,
            status: "Pending"
        });
    }

    saveData();
    e.target.reset();
    document.getElementById("editStudentId").value = "";
    document.getElementById("studentSubmit").textContent = "Add Student";
    document.getElementById("cancelEdit").classList.add("hidden");
    renderAll();
});

document.getElementById("cancelEdit").addEventListener("click", () => {
    document.getElementById("studentForm").reset();
    document.getElementById("editStudentId").value = "";
    document.getElementById("studentSubmit").textContent = "Add Student";
    document.getElementById("cancelEdit").classList.add("hidden");
    renderRoomOptions();
});

document.getElementById("studentTable").addEventListener("click", e => {
    const editId = e.target.dataset.edit;
    const deleteId = e.target.dataset.deleteStudent;

    if (editId) {
        const s = getStudent(editId);

        document.getElementById("editStudentId").value = s.id;
        document.getElementById("studentName").value = s.name;
        document.getElementById("studentEmail").value = s.email;
        document.getElementById("studentPhone").value = s.phone;
        document.getElementById("studentGender").value = s.gender;

        renderRoomOptions(s.roomId);

        document.getElementById("studentRoom").value = s.roomId;
        document.getElementById("studentSubmit").textContent = "Update Student";
        document.getElementById("cancelEdit").classList.remove("hidden");
    }

    if (deleteId && confirm("Delete this student?")) {
        students = students.filter(s => s.id !== Number(deleteId));
        fees = fees.filter(f => f.studentId !== Number(deleteId));
        saveData();
        renderAll();
    }
});

// =====================================
// ROOM MANAGEMENT
// =====================================

document.getElementById("roomForm").addEventListener("submit", e => {
    e.preventDefault();

    const number = document.getElementById("roomNumber").value.trim();
    const gender = document.getElementById("roomGender").value;
    const capacity = Number(document.getElementById("roomCapacity").value);

    if (rooms.some(r => r.number.toLowerCase() === number.toLowerCase())) {
        alert("Room number already exists.");
        return;
    }

    rooms.push({
        id: Date.now(),
        number,
        gender,
        capacity
    });

    saveData();
    e.target.reset();
    renderAll();
});

function renderRooms() {
    document.getElementById("roomList").innerHTML =
        rooms.map(room => {
            const occupied = occupiedBeds(room.id);
            const available = roomAvailable(room);

            return `
                <div class="room-card">
                    <h3>Room ${safe(room.number)}</h3>
                    <p>Hostel: ${safe(room.gender)}</p>
                    <p>Capacity: ${room.capacity}</p>
                    <p>Occupied beds: ${occupied}</p>
                    <p>Available beds: ${available}</p>
                    <span class="status ${available ? "paid" : "pending"}">
                        ${available ? "Available" : "Full"}
                    </span>
                    ${currentRole === "admin" ? `
                        <br><br>
                        <button class="delete"
                            data-delete-room="${room.id}">Delete Room</button>
                    ` : ""}
                </div>
            `;
        }).join("") || "<p>No rooms added.</p>";
}

document.getElementById("roomList").addEventListener("click", e => {
    const id = e.target.dataset.deleteRoom;
    if (!id) return;

    if (students.some(s => s.roomId === Number(id))) {
        alert("Cannot delete a room with allocated students.");
        return;
    }

    if (confirm("Delete this room?")) {
        rooms = rooms.filter(r => r.id !== Number(id));
        saveData();
        renderAll();
    }
});

// =====================================
// FEE MANAGEMENT
// =====================================

function renderFees() {
    const myStudent = studentAccount();

    const visibleFees = currentRole === "admin"
        ? fees
        : fees.filter(f => myStudent && f.studentId === myStudent.id);

    document.getElementById("feeTable").innerHTML =
        visibleFees.map(f => {
            const student = getStudent(f.studentId);

            return `
                <tr>
                    <td>${safe(student?.name || "Unknown")}</td>
                    <td>₹${f.amount.toLocaleString("en-IN")}</td>
                    <td>
                        <span class="status ${f.status === "Paid"
                            ? "paid" : "pending"}">
                            ${safe(f.status)}
                        </span>
                    </td>
                    <td>
                        ${currentRole === "admin" ? `
                            <button data-fee-id="${f.id}">
                                Mark ${f.status === "Paid" ? "Pending" : "Paid"}
                            </button>
                        ` : "Contact admin for payment"}
                    </td>
                </tr>
            `;
        }).join("") || '<tr><td colspan="4">No fee records</td></tr>';
}

document.getElementById("feeTable").addEventListener("click", e => {
    const id = Number(e.target.dataset.feeId);
    if (!id) return;

    const fee = fees.find(f => f.id === id);
    if (!fee) return;

    fee.status = fee.status === "Paid" ? "Pending" : "Paid";
    saveData();
    renderAll();
});

// =====================================
// COMPLAINT MANAGEMENT
// =====================================

document.getElementById("complaintForm").addEventListener("submit", e => {
    e.preventDefault();

    const student = studentAccount();

    if (!student) {
        alert("No student profile found for this login.");
        return;
    }

    complaints.push({
        id: Date.now(),
        studentId: student.id,
        title: document.getElementById("complaintTitle").value.trim(),
        description: document.getElementById("complaintDescription").value.trim(),
        status: "Pending"
    });

    saveData();
    e.target.reset();
    renderAll();
});

function renderComplaints() {
    const student = studentAccount();

    const visible = currentRole === "admin"
        ? complaints
        : complaints.filter(c => student && c.studentId === student.id);

    document.getElementById("complaintList").innerHTML =
        visible.map(c => {
            const owner = getStudent(c.studentId);

            return `
                <div class="item-card">
                    <h3>${safe(c.title)}</h3>
                    <p>${safe(c.description)}</p>
                    <p>Student: ${safe(owner?.name || "Unknown")}</p>
                    <p>Status: <span class="status pending">
                        ${safe(c.status)}
                    </span></p>
                    ${currentRole === "admin" ? `
                        <button data-complaint-id="${c.id}">
                            ${c.status === "Pending" ? "Resolve" : "Reopen"}
                        </button>
                    ` : ""}
                </div>
            `;
        }).join("") || "<p>No complaints available.</p>";
}

document.getElementById("complaintList").addEventListener("click", e => {
    const id = Number(e.target.dataset.complaintId);
    if (!id) return;

    const complaint = complaints.find(c => c.id === id);
    if (!complaint) return;

    complaint.status = complaint.status === "Pending"
        ? "Resolved" : "Pending";

    saveData();
    renderAll();
});

// =====================================
// VISITOR MANAGEMENT
// =====================================

document.getElementById("visitorForm").addEventListener("submit", e => {
    e.preventDefault();

    visitors.push({
        id: Date.now(),
        name: document.getElementById("visitorName").value.trim(),
        student: document.getElementById("visitorStudent").value.trim(),
        purpose: document.getElementById("visitorPurpose").value.trim(),
        date: document.getElementById("visitorDate").value
    });

    saveData();
    e.target.reset();
    renderAll();
});

function renderVisitors() {
    document.getElementById("visitorList").innerHTML =
        visitors.map(v => `
            <div class="item-card">
                <h3>${safe(v.name)}</h3>
                <p>Visiting student: ${safe(v.student)}</p>
                <p>Purpose: ${safe(v.purpose)}</p>
                <p>Date: ${safe(v.date)}</p>
                ${currentRole === "admin" ? `
                    <button class="delete" data-delete-visitor="${v.id}">
                        Delete
                    </button>
                ` : ""}
            </div>
        `).join("") || "<p>No visitor records.</p>";
}

document.getElementById("visitorList").addEventListener("click", e => {
    const id = Number(e.target.dataset.deleteVisitor);
    if (!id) return;

    if (confirm("Delete visitor record?")) {
        visitors = visitors.filter(v => v.id !== id);
        saveData();
        renderAll();
    }
});

// =====================================
// ANNOUNCEMENTS
// =====================================

document.getElementById("announcementForm").addEventListener("submit", e => {
    e.preventDefault();

    announcements.push({
        id: Date.now(),
        title: document.getElementById("announcementTitle").value.trim(),
        text: document.getElementById("announcementText").value.trim(),
        date: new Date().toLocaleDateString()
    });

    saveData();
    e.target.reset();
    renderAll();
});

function renderAnnouncements() {
    document.getElementById("announcementList").innerHTML =
        announcements.slice().reverse().map(a => `
            <div class="item-card">
                <h3>${safe(a.title)}</h3>
                <p>${safe(a.text)}</p>
                <small>${safe(a.date)}</small>
                ${currentRole === "admin" ? `
                    <br><br>
                    <button class="delete"
                        data-delete-announcement="${a.id}">
                        Delete
                    </button>
                ` : ""}
            </div>
        `).join("") || "<p>No announcements.</p>";
}

document.getElementById("announcementList").addEventListener("click", e => {
    const id = Number(e.target.dataset.deleteAnnouncement);
    if (!id) return;

    announcements = announcements.filter(a => a.id !== id);
    saveData();
    renderAll();
});

// =====================================
// STUDENT PROFILE
// =====================================

function renderProfile() {
    const student = studentAccount();

    document.getElementById("profileDetails").innerHTML = student
        ? `
            <h3>${safe(student.name)}</h3>
            <p>Email: ${safe(student.email)}</p>
            <p>Phone: ${safe(student.phone)}</p>
            <p>Hostel: ${safe(student.gender)}</p>
            <p>Room: ${safe(getRoom(student.roomId)?.number || "Not allocated")}</p>
        `
        : "<p>No student profile found. Ask the admin to register you.</p>";
}

// =====================================
// RENDER ALL SECTIONS
// =====================================

function renderAll() {
    renderDashboard();
    renderStudents();
    renderRooms();
    renderFees();
    renderComplaints();
    renderVisitors();
    renderAnnouncements();
    renderProfile();
}
