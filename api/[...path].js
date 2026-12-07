
const routes = {
  "auth": require("../lib/handlers/auth"),
  "student-auth": require("../lib/handlers/student-auth"),
  "status": require("../lib/handlers/status"),
  "logout": require("../lib/handlers/logout"),
  "health": require("../lib/handlers/health"),

  "student-data": require("../lib/handlers/student-data"),
  "student-announcements": require("../lib/handlers/student-announcements"),
  "student-submissions": require("../lib/handlers/student-submissions"),
  "student-submit-project": require("../lib/handlers/student-submit-project"),
  "student-upload-url": require("../lib/handlers/student-upload-url"),
  "student-messages": require("../lib/handlers/student-messages"),
  "student-notifications": require("../lib/handlers/student-notifications"),

  "admin-announcements": require("../lib/handlers/admin-announcements"),
  "admin-students": require("../lib/handlers/admin-students"),
  "admin-approve-student": require("../lib/handlers/admin-approve-student"),
  "admin-submissions": require("../lib/handlers/admin-submissions"),
  "admin-grade-submission": require("../lib/handlers/admin-grade-submission"),
  "admin-messages": require("../lib/handlers/admin-messages"),

  "masterclass": require("../lib/handlers/masterclass")
};

module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  const requestedPath = req.query && req.query.path;

  const routeName = Array.isArray(requestedPath)
    ? requestedPath.join("/")
    : String(requestedPath || "").replace(/^\/+|\/+$/g, "");

  const routeHandler = routes[routeName];

  if (!routeHandler) {
    return res.status(404).json({
      error: "API endpoint not found."
    });
  }

  return routeHandler(req, res);
};
