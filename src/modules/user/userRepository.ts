import UserModel,{ UserDocument } from "../../models/userModel";

export const findByIdWithPassword = async (
    id: string,
): Promise<UserDocument | null> => {
    return UserModel.findOne({
        _id: id,
        isDeleted: false,
        status: true,
    })
        .select("+password")
        .exec();
};
export const updatePassword = async (
    id: string,
    password: string,
): Promise<UserDocument | null> => {
    return UserModel.findOneAndUpdate(
        {
            _id: id,
            isDeleted: false,
            status: true,
        },
        {
            $set: {
                password,
                userUpdatedDate: new Date(),
            },
        },
        {
            returnDocument: "after",
            runValidators: true,
        },
    ).exec();
};