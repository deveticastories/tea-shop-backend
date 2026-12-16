
import bcrypt from "bcrypt";
import UserModel from "../models/userModel";
import RoleModel from "../models/roleModel";

export const seedAdmin = async (): Promise<void> => {
    const email = process.env.ADMIN_EMAIL?.toLowerCase().trim();
    const password = process.env.ADMIN_PASSWORD;

    if (!email || !password) {
        throw new Error("ADMIN_EMAIL and ADMIN_PASSWORD are required");
    }

    const adminRole = await RoleModel.findOne({
        roleName: "Admin",
        isDeleted: false,
    });

    if (!adminRole) {
        throw new Error("Admin role not found. Please seed roles first.");
    }

    const existingAdmin = await UserModel.findOne({
        email,
        isDeleted: false,
    });

    if (existingAdmin) {
        console.log(`Admin already exists: ${email}`);
        return;
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await UserModel.create({
        name: "Tea Shop Admin",
        email,
        contactNumber: "9999999999",
        address: "Kochi, Kerala, India",
        role: adminRole._id,
        password: passwordHash,
    });

    console.log(`Admin created: ${email}`);
};
