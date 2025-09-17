const router = require("express").Router();
const { register, login } = require("../controllers/auth.controller");
const auth = require("../middlewares/auth")


router.post("/register", register);
router.post("/login", login);
router.get("/login", (req, res)=>{
    res.json({message: "Get Login Working"});
})
module.exports = router;
