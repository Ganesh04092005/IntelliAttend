const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
{
    name: {
        type: String,
        required: true,
    },

    email: {
        type: String,
        required: true,
        unique: true,
    },

    password: {
        type: String,
        required: true,
    },

    role: {
        type: String,
        enum: ["student", "teacher", "admin"],
        default: "student",
    },

    // Student Only

    rollNumber: {
        type: String,
        unique: true,
        sparse: true,
    },

    // Teacher Only

    employeeId: {
        type: String,
        unique: true,
        sparse: true,
    },

    // Common

    departmentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Department",
    },

    sectionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Section",
    },

    profileImage: {
        type: String,
        default: "",
    },

    isActive: {
        type: Boolean,
        default: true,
    },
},
{
    timestamps: true,
}
);

module.exports = mongoose.model("User", userSchema);