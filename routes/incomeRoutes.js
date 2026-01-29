const express = require('express');
const { protect }= require('../middlewares/authMiddleware');
const { addIncome, getAllIncomes, deleteIncome, downloadIncomeExcel }= require('../controllers/incomeController');

const router = express.Router();

router.post('/add', protect, addIncome);
router.get('/getall', protect, getAllIncomes);
router.delete('/:id', protect, deleteIncome);
router.get('/downloadexcel', protect, downloadIncomeExcel);

module.exports = router;