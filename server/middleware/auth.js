// ✅ Re-export from the single canonical middleware file
// This ensures teacherRoutes (which imports from ./auth.js) uses the same logic
export { protect, allowRoles, adminOnly } from "./authMiddleware.js";
