// scripts/hashPassword.js
// Utility script to hash passwords for seeding the database
// Run with: node scripts/hashPassword.js <password>

import bcrypt from "bcryptjs";

const SALT_ROUNDS = 10;

async function hashPassword(plainPassword) {
    const hashed = await bcrypt.hash(plainPassword, SALT_ROUNDS);
    console.log(`\nPlain password: ${plainPassword}`);
    console.log(`Hashed password: ${hashed}\n`);
    console.log("Use this hashed password in your MongoDB User document.");
    return hashed;
}

// Get password from command line argument
const password = process.argv[2];

if (!password) {
    console.log("\nUsage: node scripts/hashPassword.js <password>");
    console.log("Example: node scripts/hashPassword.js mySecretPassword123\n");
    process.exit(1);
}

hashPassword(password);
