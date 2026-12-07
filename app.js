
const app = document.getElementById("app");

const state = {
  user: null,
  page: "home",
  loading: false
};

const icons = {
  home: "⌂",
  projects: "▣",
  messages: "✉",
  masterclass: "▤",
  notifications: "♢",
  profile: "◉",
  settings: "⚙"
};

function escapeHTML(value = "") {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function showNotice(message, type = "error") {
  const old = document.getElementById("global-notice");
  if (old) old.remove();

  const notice = document.createElement("div");
  notice.id = "global-notice";
  notice.className = `notice ${type}`;
  notice.textContent = message;

  notice.style.position = "fixed";
  notice.style.top = "18px";
  notice.style.left = "50%";
  notice.style.transform = "translateX(-50%)";
  notice.style.zIndex = "1000";
  notice.style.width = "min(450px, calc(100% - 30px))";
  notice.style.boxShadow = "0 12px 40px rgba(0,0,0,.3)";

  document.body.appendChild(notice);
  setTimeout(() => notice.remove(), 4500);
}

function setLoading(button, loading, originalText = "Continue") {
  if (!button) return;
  button.disabled = loading;
  button.textContent = loading ? "Please wait..." : originalText;
}

function renderHome() {
  state.page = "home";

  app.innerHTML = `
    <div class="app-shell">
      <section class="landing">
        <nav class="landing-nav">
          <a class="brand" href="/" onclick="return goHome(event)">
            <span class="brand-mark">AiL</span>
            <span>
              AiL Student Portal
              <small>Ayanfe Innovation Labs</small>
            </span>
          </a>

          <div class="nav-actions">
            <button class="btn btn-secondary btn-small" onclick="showLogin()">
              Login
            </button>
            <button class="btn btn-primary btn-small" onclick="showRegister()">
              Get Started
            </button>
          </div>
        </nav>

        <div class="hero">
          <div class="hero-content">
            <div class="eyebrow">
              <span class="eyebrow-dot"></span>
              A better way to learn and build
            </div>

            <h1>
              Learn. Create.
              <span class="gradient-text">Show the World.</span>
            </h1>

            <p class="hero-description">
              Your central learning and project workspace.
              Submit your projects, receive feedback, communicate
              with administrators and participate in AiL Masterclass.
            </p>

            <div class="hero-buttons">
              <button class="btn btn-primary" onclick="showRegister()">
                Get Started <span>→</span>
              </button>
              <button class="btn btn-secondary" onclick="showLogin()">
                Sign In
              </button>
            </div>

            <div class="hero-trust">
              <span>✓ Student project submissions</span>
              <span>✓ Learning community</span>
              <span>✓ Project progress tracking</span>
            </div>
          </div>

          <div class="hero-visual">
            <div class="visual-orbit">
              <div class="visual-core">
                <span>AiL</span>
              </div>

              <div class="floating-card one">
                <div class="floating-icon">🚀</div>
                <strong>Build your future</strong>
                <small>Turn ideas into projects</small>
              </div>

              <div class="floating-card two">
                <div class="floating-icon">✦</div>
                <strong>Keep learning</strong>
                <small>Grow your skills every day</small>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section class="section">
        <div class="section-heading">
          <div class="eyebrow">Your learning workspace</div>
          <h2>Everything in one place</h2>
          <p>
            A connected environment for students, projects,
            communication and learning.
          </p>
        </div>

        <div class="feature-grid">
          <article class="feature-card">
            <div class="feature-icon">📁</div>
            <h3>Project submissions</h3>
            <p>
              Submit individual or team projects and follow
              their review and approval progress.
            </p>
          </article>

          <article class="feature-card">
            <div class="feature-icon">💬</div>
            <h3>Direct communication</h3>
            <p>
              Communicate with administrators and receive
              important updates from the portal.
            </p>
          </article>

          <article class="feature-card">
            <div class="feature-icon">🎓</div>
            <h3>AiL Masterclass</h3>
            <p>
              Access the learning community and participate
              in shared class discussions.
            </p>
          </article>

          <article class="feature-card">
            <div class="feature-icon">🔔</div>
            <h3>Notifications</h3>
            <p>
              Stay informed about project reviews,
              announcements and account updates.
            </p>
          </article>

          <article class="feature-card">
            <div class="feature-icon">📊</div>
            <h3>Progress tracking</h3>
            <p>
              Follow your project status and feedback
              from your student dashboard.
            </p>
          </article>

          <article class="feature-card">
            <div class="feature-icon">📱</div>
            <h3>Mobile friendly</h3>
            <p>
              Access your learning workspace from your
              phone, tablet or computer.
            </p>
          </article>
        </div>
      </section>

      <footer class="landing-footer">
        Created by Ayanfe Innovation Labs Limited.
        <br>
        © ${new Date().getFullYear()} All rights reserved.
      </footer>
    </div>
  `;
}

function goHome(event) {
  if (event) event.preventDefault();
  renderHome();
  return false;
}

function showLogin() {
  state.page = "login";

  app.innerHTML = `
    <section class="auth-page">
      <div class="auth-card">
        <a class="brand" href="/" onclick="return goHome(event)">
          <span class="brand-mark">AiL</span>
          <span>
            AiL Student Portal
            <small>Ayanfe Innovation Labs</small>
          </span>
        </a>

        <h1>Welcome back</h1>
        <p>Sign in to continue to your learning workspace.</p>

        <div id="login-error"></div>

        <form id="login-form">
          <div class="form-group">
            <label for="login-email">Email address</label>
            <input
              class="form-control"
              id="login-email"
              name="email"
              type="email"
              placeholder="Enter your email"
              autocomplete="username"
              required
            >
          </div>

          <div class="form-group">
            <label for="login-password">Password</label>
            <input
              class="form-control"
              id="login-password"
              name="password"
              type="password"
              placeholder="Enter your password"
              autocomplete="current-password"
              required
            >
          </div>

          <div class="form-actions">
            <button class="btn btn-primary" id="login-button" type="submit">
              Sign In
            </button>
          </div>
        </form>

        <div class="form-note">
          Don't have an account?
          <a class="text-link" href="#" onclick="showRegister(); return false">
            Create an account
          </a>
        </div>

        <div class="form-note">
          <a class="text-link" href="/" onclick="return goHome(event)">
            ← Back to homepage
          </a>
        </div>
      </div>
    </section>
  `;

  document.getElementById("login-form").addEventListener("submit", handleLogin);
}

function showRegister() {
  state.page = "register";

  app.innerHTML = `
    <section class="auth-page">
      <div class="auth-card">
        <a class="brand" href="/" onclick="return goHome(event)">
          <span class="brand-mark">AiL</span>
          <span>
            AiL Student Portal
            <small>Ayanfe Innovation Labs</small>
          </span>
        </a>

        <h1>Create your account</h1>
        <p>Register as a student to join the AiL learning community.</p>

        <div id="register-error"></div>

        <form id="register-form">
          <div class="form-group">
            <label for="register-name">Full name</label>
            <input
              class="form-control"
              id="register-name"
              name="name"
              type="text"
              placeholder="Enter your full name"
              autocomplete="name"
              required
            >
          </div>

          <div class="form-group">
            <label for="register-email">Email address</label>
            <input
              class="form-control"
              id="register-email"
              name="email"
              type="email"
              placeholder="Enter your email"
              autocomplete="email"
              required
            >
          </div>

          <div class="form-group">
            <label for="register-phone">Phone number</label>
            <input
              class="form-control"
              id="register-phone"
              name="phone"
              type="tel"
              placeholder="Enter your phone number"
              autocomplete="tel"
              required
            >
          </div>

          <div class="form-group">
            <label for="register-password">Create password</label>
            <input
              class="form-control"
              id="register-password"
              name="password"
              type="password"
              placeholder="At least 8 characters"
              minlength="8"
              autocomplete="new-password"
              required
            >
          </div>

          <div class="form-group">
            <label for="register-confirm">Confirm password</label>
            <input
              class="form-control"
              id="register-confirm"
              name="confirm"
              type="password"
              placeholder="Enter password again"
              minlength="8"
              autocomplete="new-password"
              required
            >
          </div>

          <div class="notice">
            New student accounts require administrator approval
            before access to student features.
          </div>

          <div class="form-actions">
            <button class="btn btn-primary" id="register-button" type="submit">
              Create Account
            </button>
          </div>
        </form>

        <div class="form-note">
          Already registered?
          <a class="text-link" href="#" onclick="showLogin(); return false">
            Sign in
          </a>
        </div>

        <div class="form-note">
          <a class="text-link" href="/" onclick="return goHome(event)">
            ← Back to homepage
          </a>
        </div>
      </div>
    </section>
  `;

  document.getElementById("register-form").addEventListener("submit", handleRegister);
}

async function handleLogin(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const button = document.getElementById("login-button");
  const data = new FormData(form);

  const credentials = {
    email: String(data.get("email") || "").trim(),
    password: String(data.get("password") || "")
  };

  setLoading(button, true, "Sign In");

  try {
    const response = await fetch("/api/auth", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(credentials)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Unable to sign in.");
    }

    state.user = result.user || null;

    if (result.user?.role === "admin") {
      showAdminDashboard();
    } else if (result.user?.role === "student") {
      showStudentDashboard();
    } else {
      showNotice("Login succeeded, but the account role was not recognised.");
    }
  } catch (error) {
    const container = document.getElementById("login-error");
    if (container) {
      container.innerHTML = `
        <div class="notice error">${escapeHTML(error.message)}</div>
      `;
    }
  } finally {
    if (button) setLoading(button, false, "Sign In");
  }
}

async function handleRegister(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const button = document.getElementById("register-button");
  const data = new FormData(form);

  const password = String(data.get("password") || "");
  const confirm = String(data.get("confirm") || "");

  if (password !== confirm) {
    showNotice("Your passwords do not match.");
    return;
  }

  if (password.length < 8) {
    showNotice("Your password must contain at least 8 characters.");
    return;
  }

  const payload = {
    name: String(data.get("name") || "").trim(),
    email: String(data.get("email") || "").trim(),
    phone: String(data.get("phone") || "").trim(),
    password
  };

  setLoading(button, true, "Create Account");

  try {
    const response = await fetch("/api/student-auth", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Registration failed.");
    }

    app.innerHTML = `
      <section class="auth-page">
        <div class="auth-card">
          <div class="feature-icon">✓</div>
          <h1>Registration received</h1>
          <p>
            Your student account has been submitted successfully.
            Please wait for administrator approval before signing in
            to student features.
          </p>
          <div class="form-actions">
            <button class="btn btn-primary" onclick="showLogin()">
              Go to Login
            </button>
          </div>
        </div>
      </section>
    `;
  } catch (error) {
    const container = document.getElementById("register-error");
    if (container) {
      container.innerHTML = `
        <div class="notice error">${escapeHTML(error.message)}</div>
      `;
    }
  } finally {
    if (button) setLoading(button, false, "Create Account");
  }
}

function showStudentDashboard() {
  state.page = "student";
  renderDashboard("student");
}

function showAdminDashboard() {
  state.page = "admin";
  renderDashboard("admin");
}

function renderDashboard(role) {
  const isAdmin = role === "admin";
  const name = escapeHTML(state.user?.name || (isAdmin ? "Administrator" : "Student"));

  const navItems = isAdmin
    ? [
        ["home", "Overview"],
        ["projects", "Project Reviews"],
        ["messages", "Student Messages"],
        ["masterclass", "AiL Masterclass"],
        ["notifications", "Announcements"],
        ["students", "Students"]
      ]
    : [
        ["home", "Overview"],
        ["projects", "My Projects"],
        ["messages", "Messages"],
        ["masterclass", "AiL Masterclass"],
        ["notifications", "Notifications"],
        ["profile", "My Profile"]
      ];

  app.innerHTML = `
    <div class="dashboard">
      <aside class="sidebar" id="sidebar">
        <a class="brand" href="#" onclick="return false">
          <span class="brand-mark">AiL</span>
          <span>
            AiL Portal
            <small>${isAdmin ? "Administration" : "Student workspace"}</small>
          </span>
        </a>

        <div class="sidebar-label">Workspace</div>

        <nav class="sidebar-nav">
          ${navItems.map(([key, label]) => `
            <button class="nav-item ${key === "home" ? "active" : ""}"
              onclick="navigateDashboard('${key}')">
              <span class="nav-icon">${icons[key] || "•"}</span>
              ${label}
            </button>
          `).join("")}
        </nav>

        <div class="sidebar-bottom">
          <button class="nav-item" onclick="logout()">
            <span class="nav-icon">↪</span>
            Sign out
          </button>
        </div>
      </aside>

      <main class="main-area">
        <header class="topbar">
          <div class="topbar-actions">
            <button class="btn btn-secondary btn-small mobile-menu"
              onclick="toggleSidebar()">☰</button>
            <div>
              <h2>${isAdmin ? "Admin Dashboard" : "Student Dashboard"}</h2>
              <p>AiL Student Project Portal</p>
            </div>
          </div>

          <div class="topbar-actions">
            <span class="avatar">${name.charAt(0).toUpperCase()}</span>
          </div>
        </header>

        <div class="dashboard-content" id="dashboard-content">
          <section class="welcome-banner">
            <h1>Welcome, ${name}</h1>
            <p>
              ${isAdmin
                ? "Manage student activities, review projects and communicate with your learning community."
                : "Your learning journey continues here. Manage your projects and stay connected with AiL."}
            </p>
          </section>

          <div class="stats-grid">
            <article class="stat-card">
              <span>${isAdmin ? "Total Students" : "My Projects"}</span>
              <strong>—</strong>
            </article>
            <article class="stat-card">
              <span>${isAdmin ? "Pending Reviews" : "Approved Projects"}</span>
              <strong>—</strong>
            </article>
            <article class="stat-card">
              <span>Messages</span>
              <strong>—</strong>
            </article>
            <article class="stat-card">
              <span>Notifications</span>
              <strong>—</strong>
            </article>
          </div>

          <section class="content-section">
            <div class="content-heading">
              <h2>Workspace</h2>
            </div>
            <div class="empty-state">
              <span class="empty-icon">✦</span>
              <strong>Your dashboard is ready</strong>
              <p>Dashboard information will appear here as the portal modules are connected.</p>
            </div>
          </section>
        </div>
      </main>
    </div>
  `;
}


async function navigateDashboard(section) {
  if (!state.user) {
    showLogin();
    return;
  }

  const role = state.user.role;
  const isAdmin = role === "admin";

  const allowed = isAdmin
    ? ["home", "projects", "messages", "masterclass", "notifications", "students"]
    : ["home", "projects", "messages", "masterclass", "notifications", "profile"];

  if (!allowed.includes(section)) {
    showNotice("You do not have permission to access this section.");
    return;
  }

  const labels = {
    home: "Overview",
    projects: isAdmin ? "Project Reviews" : "My Projects",
    messages: isAdmin ? "Student Messages" : "Messages",
    masterclass: "AiL Masterclass",
    notifications: isAdmin ? "Announcements" : "Notifications",
    students: "Student Management",
    profile: "My Profile"
  };

  document.querySelectorAll(".nav-item").forEach(item => {
    item.classList.remove("active");
  });

  const clicked = [...document.querySelectorAll(".nav-item")]
    .find(item => item.getAttribute("onclick")?.includes(`'${section}'`));

  if (clicked) clicked.classList.add("active");

  const content = document.getElementById("dashboard-content");
  if (!content) return;

  const title = labels[section] || "Workspace";

  content.innerHTML = `
    <div class="content-heading">
      <h2>${escapeHTML(title)}</h2>
    </div>
    <div class="loading-state">
      <div class="loader"></div>
      <p>Loading your information...</p>
    </div>
  `;

  async function loadData(endpoint) {
    const response = await fetch(endpoint, {
      method: "GET",
      cache: "no-store"
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Unable to load information.");
    }

    return result;
  }

  function dateText(value) {
    if (!value) return "Date unavailable";

    const date = new Date(value);

    return Number.isNaN(date.getTime())
      ? "Date unavailable"
      : date.toLocaleDateString();
  }

  function statusText(item) {
    return String(
      item.status ||
      item.grade ||
      (item.score !== undefined ? "Reviewed" : "Submitted")
    );
  }

  function recordCard(heading, description, status = "") {
    return `
      <article class="content-section record-card">
        <div class="content-heading">
          <h3>${escapeHTML(heading)}</h3>
          ${status ? `<span class="status-badge">${escapeHTML(status)}</span>` : ""}
        </div>
        <p>${escapeHTML(description || "No additional information.")}</p>
      </article>
    `;
  }

  function emptyState(message) {
    return `
      <div class="empty-state">
        <span class="empty-icon">✦</span>
        <strong>${escapeHTML(message)}</strong>
        <p>New information will appear here when available.</p>
      </div>
    `;
  }

  function renderRecords(items, formatter, emptyMessage) {
    if (!Array.isArray(items) || items.length === 0) {
      return emptyState(emptyMessage);
    }

    return items.map(formatter).join("");
  }

  try {
    let html = "";

    if (section === "home") {
      const endpoints = isAdmin
        ? [
            "/api/admin-students",
            "/api/admin-submissions",
            "/api/admin-messages"
          ]
        : [
            "/api/student-submissions",
            "/api/student-notifications",
            "/api/student-data"
          ];

      const results = await Promise.all(
        endpoints.map(endpoint =>
          loadData(endpoint).catch(() => ({}))
        )
      );

      const counts = isAdmin
        ? [
            ["Total Students", results[0].total ?? 0],
            ["Pending Students", results[0].pending ?? 0],
            ["Project Submissions", results[1].total ?? 0],
            ["Unread Messages", results[2].unread ?? 0]
          ]
        : [
            ["My Projects", results[0].total ?? 0],
            ["Notifications", results[1].total ?? 0],
            ["Unread Notifications", results[1].unread ?? 0],
            ["Account", results[2].student ? "Active" : "—"]
          ];

      html = `
        <section class="welcome-banner">
          <h1>Welcome, ${escapeHTML(state.user.name || (isAdmin ? "Administrator" : "Student"))}</h1>
          <p>
            ${isAdmin
              ? "Manage student activities, project submissions and communication."
              : "Track your projects, receive updates and continue learning with AiL."}
          </p>
        </section>

        <div class="stats-grid">
          ${counts.map(([label, value]) => `
            <article class="stat-card">
              <span>${escapeHTML(label)}</span>
              <strong>${escapeHTML(value)}</strong>
            </article>
          `).join("")}
        </div>

        ${emptyState("Your dashboard information is up to date")}
      `;
    }

    else if (section === "projects") {
      const result = await loadData(
        isAdmin ? "/api/admin-submissions" : "/api/student-submissions"
      );

      const items = result.submissions || [];

      html = renderRecords(
        items,
        item => {
          const heading = item.title ||
            item.projectTitle ||
            item.name ||
            item.category ||
            "Project submission";

          const details = [
            item.studentName || item.name || "",
            item.category || "",
            item.projectType || "",
            item.score !== undefined ? `Score: ${item.score}/100` : "",
            dateText(item.createdAt || item.submittedAt)
          ].filter(Boolean).join(" • ");

          return recordCard(
            heading,
            details,
            statusText(item)
          );
        },
        "No project submissions found"
      );
    }

    else if (section === "students") {
      const result = await loadData("/api/admin-students");

      html = `
        <div class="stats-grid">
          <article class="stat-card">
            <span>Total Students</span>
            <strong>${result.total ?? 0}</strong>
          </article>
          <article class="stat-card">
            <span>Pending Approval</span>
            <strong>${result.pending ?? 0}</strong>
          </article>
          <article class="stat-card">
            <span>Approved</span>
            <strong>${result.approved ?? 0}</strong>
          </article>
          <article class="stat-card">
            <span>Rejected</span>
            <strong>${result.rejected ?? 0}</strong>
          </article>
        </div>

        ${renderRecords(
          result.students || [],
          student => recordCard(
            student.name || "Student",
            `${student.email || ""} • ${student.phone || ""} • Registered: ${dateText(student.createdAt)}`,
            student.status || "pending"
          ),
          "No student accounts found"
        )}
      `;
    }

    
    else if (section === "messages") {
      const result = await loadData(
        isAdmin ? "/api/admin-messages" : "/api/student-messages"
      );

      const messages = result.messages || [];

      html = `
        <section class="content-section">
          <h3>${isAdmin ? "Student conversations" : "Contact AiL Administration"}</h3>
          <p>
            ${isAdmin
              ? "Read student messages and reply directly to each student."
              : "Send a message to the administration and view their replies here."}
          </p>
        </section>

        ${!isAdmin ? `
          <section class="content-section">
            <h3>Send a message</h3>
            <form id="student-message-form">
              <div class="form-group">
                <label for="student-message-text">Your message</label>
                <textarea
                  class="form-control"
                  id="student-message-text"
                  name="message"
                  rows="4"
                  maxlength="5000"
                  placeholder="Write your message..."
                  required
                ></textarea>
              </div>
              <button class="btn btn-primary" type="submit">
                Send Message
              </button>
            </form>
          </section>
        ` : ""}

        ${messages.length === 0
          ? emptyState("No messages yet")
          : messages.map(message => {
              const fromAdmin = message.senderRole === "admin";
              const sender = message.senderName ||
                (fromAdmin ? "Administrator" : "Student");

              const studentId = message.senderId ||
                message.sender_id ||
                message.studentId ||
                message.student_id || "";

              const studentEmail = message.senderEmail ||
                message.sender_email ||
                message.studentEmail ||
                message.student_email || "";

              return `
                <article class="content-section record-card">
                  <div class="content-heading">
                    <h3>${escapeHTML(sender)}</h3>
                    <span class="status-badge">
                      ${fromAdmin ? "Administrator reply" : "Student message"}
                    </span>
                  </div>

                  <p>${escapeHTML(message.message || "")}</p>
                  <small>${escapeHTML(dateText(message.createdAt))}</small>

                  ${isAdmin && !fromAdmin ? `
                    <form class="admin-reply-form"
                      data-student-id="${escapeHTML(studentId)}"
                      data-student-email="${escapeHTML(studentEmail)}">

                      <div class="form-group">
                        <label>Reply to this student</label>
                        <textarea
                          class="form-control"
                          name="message"
                          rows="3"
                          maxlength="5000"
                          placeholder="Write your reply..."
                          required
                        ></textarea>
                      </div>

                      <button class="btn btn-primary" type="submit">
                        Send Reply
                      </button>
                    </form>
                  ` : ""}
                </article>
              `;
            }).join("")
        }
      `;
    }
      
    else if (section === "notifications") {
      const result = await loadData(
        isAdmin ? "/api/admin-announcements" : "/api/student-notifications"
      );

      const items = isAdmin
        ? result.announcements || []
        : result.notifications || [];

      html = `
        ${isAdmin ? `
          <div class="content-section">
            <p>Published announcements for the student community.</p>
          </div>
        ` : ""}

        ${renderRecords(
          items,
          item => recordCard(
            item.title || "Notification",
            `${item.message || ""} • ${dateText(item.createdAt)}`,
            item.type || (item.read ? "Read" : "New")
          ),
          isAdmin ? "No announcements published yet" : "You have no notifications"
        )}
      `;
    }

    else if (section === "profile") {
      const result = await loadData("/api/student-data");
      const student = result.student || {};

      html = `
        <section class="content-section">
          <div class="content-heading">
            <h3>Student Information</h3>
          </div>

          ${recordCard("Full Name", student.name || student.fullName || state.user.name)}
          ${recordCard("Email Address", student.email || state.user.email)}
          ${recordCard("Phone Number", student.phone || "Not provided")}
          ${recordCard("Account Status", student.status || (student.approved ? "Approved" : "Pending"))}
        </section>
      `;
    }

   
    else if (section === "masterclass") {
      const result = await loadData("/api/masterclass");
      const messages = result.messages || [];

      html = `
        <section class="content-section masterclass-banner">
          <div class="content-heading">
            <div>
              <h3>🎓 AiL Masterclass Community</h3>
              <p>One shared learning space for all approved students and AiL administrators.</p>
            </div>
            <span class="status-badge">Live Classroom</span>
          </div>
          <div class="stats-grid">
            <article class="stat-card">
              <span>Total Class Messages</span>
              <strong>${messages.length}</strong>
            </article>
            <article class="stat-card">
              <span>Your Role</span>
              <strong>${escapeHTML(state.user.role === "admin" ? "Admin" : "Student")}</strong>
            </article>
          </div>
        </section>

        <section class="content-section">
          <div class="content-heading">
            <h3>Class Discussion</h3>
            <p>Share questions, ideas and learning updates.</p>
          </div>

          <div class="masterclass-chat">
            <div class="masterclass-messages">
              ${messages.length === 0
                ? emptyState("Welcome to the AiL Masterclass. Start the first discussion!")
                : messages.map(message => {
                    const ownMessage =
                      String(message.senderId || "") ===
                      String(state.user.id || state.user.studentId || state.user.student_id || state.user.email || "");

                    return `
                      <article class="masterclass-message ${ownMessage ? "own-message" : ""}">
                        <div class="masterclass-message-head">
                          <strong>${escapeHTML(message.senderName || "AiL Member")}</strong>
                          <span class="status-badge">${escapeHTML(message.senderRole || "student")}</span>
                        </div>
                        <p>${escapeHTML(message.message || "")}</p>
                        <small>${escapeHTML(dateText(message.createdAt))}</small>
                      </article>
                    `;
                  }).join("")
              }
            </div>

            <form id="masterclass-message-form" class="masterclass-compose">
              <label for="masterclass-message">Send to the class</label>
              <textarea
                id="masterclass-message"
                name="message"
                rows="3"
                maxlength="5000"
                placeholder="Write a question or share something with the class..."
                required
              ></textarea>
              <button class="btn btn-primary" type="submit">
                Send to Masterclass
              </button>
            </form>
          </div>
        </section>
      `;
    }
    

    if (content.isConnected) {
      content.innerHTML = `
        <div class="content-heading">
          <h2>${escapeHTML(title)}</h2>
          <button class="btn btn-secondary btn-small"
            onclick="navigateDashboard('${section}')">
            Refresh
          </button>
        </div>
                ${html}
      `;

           if (section === "messages") {
        content.querySelectorAll(
          "#student-message-form, .admin-reply-form"
        ).forEach(form => {
          form.addEventListener("submit", sendPortalMessage);
        });
      }

      if (section === "masterclass") {
        const form = content.querySelector("#masterclass-message-form");

        if (form) {
          form.addEventListener("submit", sendMasterclassMessage);
        }
    }

  } catch (error) {
    if (content.isConnected) {
      content.innerHTML = `
        <div class="content-heading">
          <h2>${escapeHTML(title)}</h2>
        </div>
        <div class="notice error">
          ${escapeHTML(error.message)}
        </div>
        <button class="btn btn-secondary"
          onclick="navigateDashboard('${section}')">
          Try Again
        </button>
      `;
    }
  }

    const sidebar = document.getElementById("sidebar");
  if (sidebar) sidebar.classList.remove("open");
}

async function sendPortalMessage(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const message = String(
    new FormData(form).get("message") || ""
  ).trim();

  if (!message) {
    showNotice("Please enter a message.");
    return;
  }

  const isReply = form.classList.contains("admin-reply-form");

  const payload = isReply
    ? {
        action: "reply",
        studentId: form.dataset.studentId || "",
        studentEmail: form.dataset.studentEmail || "",
        message
      }
    : { message };

  if (isReply && !payload.studentId && !payload.studentEmail) {
    showNotice("Student information is missing.");
    return;
  }

  if (button) {
    button.disabled = true;
    button.textContent = "Sending...";
  }

  try {
    const response = await fetch(
      isReply ? "/api/admin-messages" : "/api/student-messages",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Message could not be sent.");
    }

    showNotice(
      isReply ? "Reply sent successfully." : "Message sent successfully.",
      "success"
    );

    await navigateDashboard("messages");

  } catch (error) {
    showNotice(error.message);

    if (button) {
      button.disabled = false;
      button.textContent = isReply ? "Send Reply" : "Send Message";
    }
  }
}

async function sendMasterclassMessage(event) {
  event.preventDefault();

  const form = event.currentTarget;
  const button = form.querySelector('button[type="submit"]');
  const message = String(
    new FormData(form).get("message") || ""
  ).trim();

  if (!message) {
    showNotice("Please enter a class message.");
    return;
  }

  if (button) {
    button.disabled = true;
    button.textContent = "Sending...";
  }

  try {
    const response = await fetch("/api/masterclass", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ message })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || "Unable to send class message.");
    }

    showNotice("Your message has been shared with the class.", "success");
    await navigateDashboard("masterclass");

  } catch (error) {
    showNotice(error.message);

    if (button) {
      button.disabled = false;
      button.textContent = "Send to Masterclass";
    }
  }
}

function toggleSidebar() {
  const sidebar = document.getElementById("sidebar");

  if (sidebar) {
    sidebar.classList.toggle("open");
  }
}

async function logout() {
  try {
    await fetch("/api/logout", {
      method: "POST"
    });
  } catch (error) {
    console.error("Logout error:", error);
  }

  state.user = null;
  renderHome();
  showNotice("You have signed out successfully.", "success");
}

async function checkExistingSession() {
  try {
    const response = await fetch("/api/status", {
      method: "GET",
      cache: "no-store"
    });

    if (!response.ok) {
      renderHome();
      return;
    }

    const result = await response.json();

    if (result.authenticated && result.user) {
      state.user = result.user;

      if (result.user.role === "admin") {
        showAdminDashboard();
        return;
      }

      if (result.user.role === "student") {
        showStudentDashboard();
        return;
      }
    }
  } catch (error) {
    console.error("Session check failed:", error);
  }

  renderHome();
}

checkExistingSession();
