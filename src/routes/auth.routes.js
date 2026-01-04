const router = require("express").Router();
const { register, login, logout } = require("../controllers/auth.controller");
const auth = require("../middlewares/auth")


router.post("/register", register);
router.post("/login", login);
router.post("/logout", logout);
router.get("/login", (req, res)=>{
    res.json({message: "Get Login Working"});
})
module.exports = router;
