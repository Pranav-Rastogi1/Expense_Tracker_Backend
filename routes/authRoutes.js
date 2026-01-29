const express = require('express');
const { protect } = require('../middlewares/authMiddleware');
const { registerUser, loginUser, getUserProfile }= require('../controllers/authController');
const upload=require("../middlewares/uploadMiddleware");

const router = express.Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.get('/profile',protect, getUserProfile);

router.post("/upload-photo",upload.single("image"),(req,res)=>{
    if(!req.file){
        return res.status(400).json({message:'No file uploaded'});
    }
    const filePath=`${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    res.status(200).json({filePath});
});

module.exports = router;