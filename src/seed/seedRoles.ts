import RoleModel from "../models/roleModel";

export const seedRoles = async (): Promise<void> => {
    const roles = [
        {
            roleName: "Admin",
            modules: ["Dashboard"],
        },
    ];

    for (const role of roles) {
        await RoleModel.findOneAndUpdate(
            {
                roleName: role.roleName,
                isDeleted: false,
            },
            {
                $setOnInsert: role,
            },
            {
                upsert: true,
                returnDocument: "after",
            },
        );
    }

    console.log("Admin role seeded successfully");
};