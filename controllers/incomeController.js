const Income = require('../models/Income');
const XLSX = require('xlsx');

// Add Income
exports.addIncome = async (req, res) => {
    const userId = req.user.id;

    try{
        const { icon, source, amount, date } = req.body;
        // validation
        if (!source || !amount || !date) {
            return res.status(400).json({ message: 'Please provide source, amount, and date' });
        }

        const income = new Income({
            userId,
            icon,
            source,
            amount,
            date: new Date(date)
        });

        await income.save();
        res.status(201).json({ message: 'Income added successfully', income });
    }catch(error){
        res.status(500).json({ message: 'Error in adding income', error: error.message });
    }
};

// Get All Incomes
exports.getAllIncomes = async (req, res) => {
    const userId = req.user.id;
    try{
        const incomes = await Income.find({ userId }).sort({ date: -1 }); // Sort by date in descending order
        res.status(200).json({ incomes });
    }catch(error){
        res.status(500).json({ message: 'Error in fetching incomes', error: error.message });
    }
};

// Delete Income
exports.deleteIncome = async (req, res) => {
    const userId = req.user.id;
    try{
        await Income.findByIdAndDelete(req.params.id);
        res.status(200).json({ message: 'Income deleted successfully' });
    }catch(error){
        res.status(500).json({ message: 'Error in deleting income', error: error.message });
    }
};

// Download Incomes as Excel
exports.downloadIncomeExcel = async (req, res) => {
    const userId = req.user.id;
    try{
        const incomes = await Income.find({ userId }).sort({ date: -1 });
        
        // Create workbook and worksheet for excel
        const data=incomes.map((item)=>({
            Source:item.source,
            Amount:item.amount,
            Date:item.date.toISOString().split('T')[0]

        }));
        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();

        XLSX.utils.book_append_sheet(workbook, worksheet, 'Incomes');
        XLSX.write(workbook, { type: 'buffer' });
        XLSX.writeFile(workbook, 'Incomes.xlsx');
        res.download('Incomes.xlsx');

    }
    catch(error){
        res.status(500).json({ message: 'Error in downloading incomes', error: error.message });
    }
};