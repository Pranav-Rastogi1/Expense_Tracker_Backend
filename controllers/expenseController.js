const Expense = require('../models/Expense');
const XLSX = require('xlsx');

// Add Expense
exports.addExpense = async (req, res) => {
const userId = req.user.id;

    try{
        const { icon, category, amount, date } = req.body;
        // validation
        if (!category || !amount || !date) {
            return res.status(400).json({ message: 'Please provide category, amount, and date' });
        }

        const expense = new Expense({
            userId,
            icon,
            category,
            amount,
            date: new Date(date)
        });

        await expense.save();
        res.status(201).json({ message: 'Expense added successfully', expense });
    }catch(error){
        res.status(500).json({ message: 'Error in adding expense', error: error.message });
    }
};

// Get All Expenses
exports.getAllExpense = async (req, res) => {
const userId = req.user.id;
    try{
        const expense = await Expense.find({ userId }).sort({ date: -1 }); // Sort by date in descending order
        res.status(200).json({ expense });
    }catch(error){
        res.status(500).json({ message: 'Error in fetching expenses', error: error.message });
    }
};

// Delete Expense
exports.deleteExpense = async (req, res) => {
const userId = req.user.id;
    try{
        await Expense.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Expense deleted successfully' });
    }catch(error){
        res.status(500).json({ message: 'Error in deleting expense', error: error.message });
    }
};

// Download Expenses as Excel
exports.downloadExpenseExcel = async (req, res) => {
const userId = req.user.id;
    try{
        const expense = await Expense.find({ userId }).sort({ date: -1 });
        
        // Create workbook and worksheet for excel
        const data=expense.map((item)=>({
            Category:item.category,
            Amount:item.amount,
            Date:item.date.toISOString().split('T')[0]

        }));
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Expenses');
        XLSX.write(workbook, { type: 'buffer' });
        XLSX.writeFile(workbook, 'Expenses.xlsx');
        res.download('Expenses.xlsx');

    }
    catch(error){
        res.status(500).json({ message: 'Error in downloading expenses', error: error.message });
    }
};