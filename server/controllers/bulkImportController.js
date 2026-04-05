// server/controllers/bulkImportController.js
import XLSX from "xlsx";
import User from "../models/User.js";
import {
  validateRow,
  validateEmail,
  checkDuplicatesInFile,
} from "../utils/bulkImportValidator.js";

export const bulkImportTeachers = async (req, res) => {
  try {
    // Check if file is provided
    if (!req.file) {
      return res.status(400).json({ message: "Excel file is required" });
    }

    // Validate file type
    const allowedMimes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];
    if (!allowedMimes.includes(req.file.mimetype)) {
      return res.status(400).json({ message: "Only Excel files (.xlsx, .xls) are allowed" });
    }

    // Parse Excel file
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(worksheet);

    if (rows.length === 0) {
      return res.status(400).json({ message: "Excel file is empty" });
    }

    // Validate each row
    const validationResults = rows.map((row, idx) =>
      validateRow(row, idx + 2) // +2 for 1-based indexing + header
    );

    const invalidRows = validationResults.filter((v) => !v.isValid);

    // Check for duplicates within the file
    const validRows = rows.filter((_, idx) =>
      validationResults[idx].isValid
    );
    const duplicatesInFile = checkDuplicatesInFile(validRows);

    // Get all existing emails and usernames from DB
    const existingEmails = await User.distinct("email");
    const existingUsernames = await User.find({}, { username: 1 }).lean();
    const existingUsernameSet = new Set(
      existingUsernames.map((u) => u.username?.toLowerCase())
    );

    // Check against DB duplicates
    const dbDuplicates = [];
    const rowsToProcess = [];

    validRows.forEach((row, fileIdx) => {
      const originalRowIdx = rows.findIndex((r) => r === row);
      const email = row.email.toLowerCase().trim();
      const username = row.username.trim().toLowerCase();

      const dbDupEmail = existingEmails.some(
        (e) => e.toLowerCase() === email
      );
      const dbDupUsername = existingUsernameSet.has(username);

      if (dbDupEmail || dbDupUsername) {
        dbDuplicates.push({
          rowIndex: originalRowIdx + 2,
          email: row.email,
          username: row.username,
          reason: dbDupEmail
            ? "email already exists in database"
            : "username already exists in database",
        });
      } else {
        rowsToProcess.push({
          ...row,
          originalRowIndex: originalRowIdx + 2,
        });
      }
    });

    // Prepare user documents
    const usersToInsert = rowsToProcess.map((row) => ({
      name: row.username.trim(), // Use username as name initially
      username: row.username.trim().toLowerCase(),
      email: row.email.toLowerCase().trim(),
      password: row.password, // Will be hashed by pre-save hook
      role: "teacher",
    }));

    // Insert valid users
    const insertedUsers = [];
    const insertErrors = [];

    if (usersToInsert.length > 0) {
      try {
        const createdUsers = await User.insertMany(usersToInsert, {
          ordered: false, // Continue on error
        });
        insertedUsers.push(
          ...createdUsers.map((u) => ({
            _id: u._id,
            username: u.username,
            email: u.email,
            role: u.role,
          }))
        );
      } catch (insertError) {
        // Handle insertMany errors (shouldn't happen with our validation, but safety)
        if (insertError.writeErrors) {
          insertError.writeErrors.forEach((err) => {
            insertErrors.push({
              email: usersToInsert[err.index].email,
              reason: err.errmsg,
            });
          });
        }
      }
    }

    // Compile all failures
    const skippedRows = [
      ...invalidRows.map((v) => ({
        rowIndex: v.rowIndex,
        email: rows[v.rowIndex - 2]?.email || "unknown",
        reason: v.errors.join("; "),
      })),
      ...duplicatesInFile,
      ...dbDuplicates,
      ...insertErrors,
    ];

    res.status(200).json({
      message: "Bulk import completed",
      summary: {
        totalRows: rows.length,
        inserted: insertedUsers.length,
        skipped: skippedRows.length,
      },
      inserted: insertedUsers,
      skipped: skippedRows,
    });
  } catch (error) {
    console.error("Bulk import error:", error);
    res.status(500).json({
      message: "Bulk import failed",
      error: error.message,
    });
  }
};

// Bulk import students (same logic as teachers, but role = "student")
export const bulkImportStudents = async (req, res) => {
  try {
    // Check if file is provided
    if (!req.file) {
      return res.status(400).json({ message: "Excel file is required" });
    }

    // Validate file type
    const allowedMimes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
    ];
    if (!allowedMimes.includes(req.file.mimetype)) {
      return res.status(400).json({ message: "Only Excel files (.xlsx, .xls) are allowed" });
    }

    // Parse Excel file
    const workbook = XLSX.read(req.file.buffer, { type: "buffer" });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const rows = XLSX.utils.sheet_to_json(worksheet);

    if (rows.length === 0) {
      return res.status(400).json({ message: "Excel file is empty" });
    }

    // Validate each row
    const validationResults = rows.map((row, idx) =>
      validateRow(row, idx + 2) // +2 for 1-based indexing + header
    );

    const invalidRows = validationResults.filter((v) => !v.isValid);

    // Check for duplicates within the file
    const validRows = rows.filter((_, idx) =>
      validationResults[idx].isValid
    );
    const duplicatesInFile = checkDuplicatesInFile(validRows);

    // Get all existing emails and usernames from DB
    const existingEmails = await User.distinct("email");
    const existingUsernames = await User.find({}, { username: 1 }).lean();
    const existingUsernameSet = new Set(
      existingUsernames.map((u) => u.username?.toLowerCase())
    );

    // Check against DB duplicates
    const dbDuplicates = [];
    const rowsToProcess = [];

    validRows.forEach((row, fileIdx) => {
      const originalRowIdx = rows.findIndex((r) => r === row);
      const email = row.email.toLowerCase().trim();
      const username = row.username.trim().toLowerCase();

      const dbDupEmail = existingEmails.some(
        (e) => e.toLowerCase() === email
      );
      const dbDupUsername = existingUsernameSet.has(username);

      if (dbDupEmail || dbDupUsername) {
        dbDuplicates.push({
          rowIndex: originalRowIdx + 2,
          email: row.email,
          username: row.username,
          reason: dbDupEmail
            ? "email already exists in database"
            : "username already exists in database",
        });
      } else {
        rowsToProcess.push({
          ...row,
          originalRowIndex: originalRowIdx + 2,
        });
      }
    });

    // Prepare user documents
    const usersToInsert = rowsToProcess.map((row) => ({
      name: row.username.trim(), // Use username as name initially
      username: row.username.trim().toLowerCase(),
      email: row.email.toLowerCase().trim(),
      password: row.password, // Will be hashed by pre-save hook
      role: "student",
    }));

    // Insert valid users
    const insertedUsers = [];
    const insertErrors = [];

    if (usersToInsert.length > 0) {
      try {
        const createdUsers = await User.insertMany(usersToInsert, {
          ordered: false, // Continue on error
        });
        insertedUsers.push(
          ...createdUsers.map((u) => ({
            _id: u._id,
            username: u.username,
            email: u.email,
            role: u.role,
          }))
        );
      } catch (insertError) {
        // Handle insertMany errors (shouldn't happen with our validation, but safety)
        if (insertError.writeErrors) {
          insertError.writeErrors.forEach((err) => {
            insertErrors.push({
              email: usersToInsert[err.index].email,
              reason: err.errmsg,
            });
          });
        }
      }
    }

    // Compile all failures
    const skippedRows = [
      ...invalidRows.map((v) => ({
        rowIndex: v.rowIndex,
        email: rows[v.rowIndex - 2]?.email || "unknown",
        reason: v.errors.join("; "),
      })),
      ...duplicatesInFile,
      ...dbDuplicates,
      ...insertErrors,
    ];

    res.status(200).json({
      message: "Bulk import completed",
      summary: {
        totalRows: rows.length,
        inserted: insertedUsers.length,
        skipped: skippedRows.length,
      },
      inserted: insertedUsers,
      skipped: skippedRows,
    });
  } catch (error) {
    console.error("Bulk import error:", error);
    res.status(500).json({
      message: "Bulk import failed",
      error: error.message,
    });
  }
};
