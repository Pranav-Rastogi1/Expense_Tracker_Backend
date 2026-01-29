const Income = require('../models/Income');
const Expense = require('../models/Expense');
const {isValidObjectId,Types} = require('mongoose');

// Get Dashboard Data
exports.getDashboardData = async (req, res) => {
   
    try {
        const userId = req.user.id;
        const userObjectId = new Types.ObjectId(String(userId));

        const totalIncome = await Income.aggregate([
            {
                $match: { userId: userObjectId }
            },
            {
                $group: {_id:null, total: { $sum: "$amount" }}
            }
        ]);
        console.log(totalIncome,{totalIncome,userId:isValidObjectId(userId)});

        const totalExpense = await Expense.aggregate([
            {
                $match: { userId: userObjectId }
            },
            {
                $group: {_id:null, total: { $sum: "$amount" }}
            }
        ]);
        console.log(totalExpense,{totalExpense,userId:isValidObjectId(userId)});

        // Get income transaction in the last 60 days
        const incomeTransactions = await Income.find({
            userId,
            date: { $gte: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) }
        }).sort({ date: -1 });
        // get total income for last 60 days
        const totalIncomeLast60Days = incomeTransactions.reduce((acc, curr) => acc + curr.amount, 0);

        // Get expense transaction in the last 60 days
        const expenseTransactions = await Expense.find({
            userId,
            date: { $gte: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000) }
        }).sort({ date: -1 });

        // get total expense for last 60 days
        const totalExpenseLast60Days = expenseTransactions.reduce((acc, curr) => acc + curr.amount, 0);

        // Fetch recent 5 income transactions
        const recentIncome = await Income.find({ userId }).sort({ date: -1 }).limit(5);

        // Fetch recent 5 expense transactions
        const recentExpense = await Expense.find({ userId }).sort({ date: -1 }).limit(5);

        // Fetch last 5 transactions (income + expense)
        const last5Transactions = [
            ...(await Income.find({ userId }).sort({ date: -1 }).limit(5)).map((txn) => ({...txn.toObject(), type: 'income' })),
            ...(await Expense.find({ userId }).sort({ date: -1 }).limit(5)).map((txn) => ({...txn.toObject(), type: 'expense' }))
        ].sort((a, b) => b.date - a.date);

        res.status(200).json({
            totalBalance: (totalIncome[0] ? totalIncome[0].total : 0) - (totalExpense[0] ? totalExpense[0].total : 0),
            totalIncome: totalIncome[0] ? totalIncome[0].total : 0,
            totalExpense: totalExpense[0] ? totalExpense[0].total : 0,
            IncomeLast60Days:{ total: totalIncomeLast60Days , transactions: incomeTransactions },
            ExpenseLast60Days:{ total: totalExpenseLast60Days , transactions: expenseTransactions },
            recentIncome,
            recentExpense,
            recentTransactions: last5Transactions,
        });
    } catch (error) {
        res.status(500).json({ message: 'Error fetching dashboard data', error: error.message });
    }
};