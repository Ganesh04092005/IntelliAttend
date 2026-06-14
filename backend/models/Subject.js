const mongoose = require("mongoose");

const subjectSchema = new mongoose.Schema(
{
    subjectName: {
        type: String,
        required: true,
    },

    subjectCode: {
        type: String,
        required: true,
        unique: true,
    },

    teacherId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },

    sectionId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Section",
        required: true,
    },
},
{
    timestamps: true,
}
);

module.exports = mongoose.model(
    "Subject",
    subjectSchema
);