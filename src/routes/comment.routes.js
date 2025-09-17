const router = require("express").Router();
const { getAllCommentsByVideoId, create, remove } = require("../controllers/comment.controller");
const auth = require("../middlewares/auth"); // JWT middleware

router.get("/:videoId", getAllCommentsByVideoId);
router.post("/", auth, create);
router.delete("/:id", auth, remove);

module.exports = router;
