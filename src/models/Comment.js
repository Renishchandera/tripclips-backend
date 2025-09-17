const mongoose = require("mongoose");

const CommentSchema = mongoose.Schema(
    {
        commentText: {type: String, required: true},
        postedOn: {type: mongoose.Schema.Types.ObjectId, ref: "Video", required: true},
        postedBy: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true},
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Comment", CommentSchema);