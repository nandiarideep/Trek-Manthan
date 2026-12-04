import mongoose from 'mongoose';

const budgetSchema = new mongoose.Schema({
    amount: { type: String, required: true, trim: true, unique: true },
    active: { type: Boolean, default: true },
}, { timestamps: true });

export default mongoose.models.Budget || mongoose.model('Budget', budgetSchema);