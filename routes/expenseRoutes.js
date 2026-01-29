const express = require('express');
const { protect }= require('../middlewares/authMiddleware');
const { addExpense, getAllExpense, deleteExpense, downloadExpenseExcel }= require('../controllers/expenseController');

const router = express.Router();

router.post('/add', protect, addExpense);
router.get('/getall', protect, getAllExpense);
router.delete('/:id', protect, deleteExpense);
router.get('/downloadexcel', protect, downloadExpenseExcel);

module.exports = router;