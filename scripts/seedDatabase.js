// scripts/seedDatabase.js
// Run with: node scripts/seedDatabase.js

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const MONGODB_URI = "mongodb://127.0.0.1:27017/college_portal";
const SALT_ROUNDS = 10;

// Sample Users
const users = [
    {
        _id: "e1999",
        name: "Aloke Kumar",
        password: "Example@123",
        role: "faculty",
        courses: ["23CST-302"], // Assigned courses
        sections: ["23BCS_KRG-3_B"],
        section: null,
        department: "CSE"
    },
    {
        _id: "23BCS001",
        name: "Rahul Sharma",
        password: "Student@123",
        role: "student",
        courses: ["23CST-302", "23CST-303", "23CSH-301", "23CSH-304", "23CSI-301", "23CSP-332", "23CSP-333", "23CSP-339", "23TDP-311", "23TDT-312"],
        sections: [],
        section: "23BCS_KRG-3_B",
        department: "CSE"
    }
];

// Sample Courses
const courses = [
    { _id: "23CST-302", name: "Computer Networks", type: "Theory", department: "CSE", section: "23BCS_KRG-3_B", facultyId: "e1999", facultyName: "Aloke Kumar" },
    { _id: "23CST-303", name: "Operating System", type: "Theory", department: "CSE", section: "23BCS_KRG-3_B", facultyId: null, facultyName: "Not Assigned" },
    { _id: "23CSH-301", name: "Design and Analysis of Algorithms", type: "Theory/Practical", department: "CSE", section: "23BCS_KRG-3_B", facultyId: null, facultyName: "Not Assigned" },
    { _id: "23CSH-304", name: "Project Based Learning in Java", type: "Theory/Practical", department: "CSE", section: "23BCS_KRG-3_B", facultyId: null, facultyName: "Not Assigned" },
    { _id: "23CSI-301", name: "Institute/Industrial Summer Training", type: "Practical", department: "CSE", section: "23BCS_KRG-3_B", facultyId: null, facultyName: "Not Assigned" },
    { _id: "23CSP-332", name: "Competitive Coding-I", type: "Practical", department: "CSE", section: "23BCS_KRG-3_B", facultyId: null, facultyName: "Not Assigned" },
    { _id: "23CSP-333", name: "ADBMS", type: "Practical", department: "CSE", section: "23BCS_KRG-3_B", facultyId: null, facultyName: "Not Assigned" },
    { _id: "23CSP-339", name: "Full Stack-I", type: "Practical", department: "CSE", section: "23BCS_KRG-3_B", facultyId: null, facultyName: "Not Assigned" },
    { _id: "23TDP-311", name: "Soft Skills-III", type: "Practical", department: "CSE", section: "23BCS_KRG-3_B", facultyId: null, facultyName: "Not Assigned" },
    { _id: "23TDT-312", name: "Aptitude-III", type: "Practical", department: "CSE", section: "23BCS_KRG-3_B", facultyId: null, facultyName: "Not Assigned" },
];

async function seedDatabase() {
    try {
        console.log("Connecting to MongoDB...");
        await mongoose.connect(MONGODB_URI);
        console.log("Connected!\n");

        const db = mongoose.connection.db;

        // Clear existing data
        console.log("Clearing existing data...");
        await db.collection("users").deleteMany({});
        await db.collection("courses").deleteMany({});

        // Hash passwords and insert users
        console.log("Inserting users...");
        for (const user of users) {
            const hashedPassword = await bcrypt.hash(user.password, SALT_ROUNDS);
            await db.collection("users").insertOne({
                ...user,
                password: hashedPassword
            });
            console.log(`  ✓ Added ${user.role}: ${user.name} (ID: ${user._id})`);
        }

        // Insert courses
        console.log("\nInserting courses...");
        await db.collection("courses").insertMany(courses);
        console.log(`  ✓ Added ${courses.length} courses`);

        console.log("\n========================================");
        console.log("Database seeded successfully!");
        console.log("========================================\n");
        console.log("You can now login with:");
        console.log("  Faculty: ID=e1999, Password=Example@123");
        console.log("  Student: ID=23BCS001, Password=Student@123\n");

        await mongoose.disconnect();
        process.exit(0);
    } catch (error) {
        console.error("Error seeding database:", error);
        process.exit(1);
    }
}

seedDatabase();
