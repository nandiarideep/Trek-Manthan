import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import Budget from '@/models/budget.model';

// Get Api
export async function GET() {
    try {
        await connectDB();

        const budget = await Budget.find({ active: true }).sort({ amount: 1 }).select('amount');
        return NextResponse.json(budget);
    } catch (error) {
        console.error('Failed to load budget:', error);
        return NextResponse.json({ message: 'Failed to load budget' }, { status: 500 });
    }
}

// Post Api
export async function POST(request) {
    try {
        await connectDB();
        const { amount } = await request.json();
        const normalizedName = typeof amount === 'string' ? amount.trim() : '';

        if (!normalizedName) {
            return NextResponse.json({ message: 'Budget is required' }, { status: 400 });
        }

        const existingTripType = await Budget.findOne({ amount: { $regex: `^${normalizedName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, $options: 'i' } });
        if (existingTripType) {
            return NextResponse.json({ message: 'Budget already exists' }, { status: 409 });
        }

        const tripType = await Budget.create({ amount: normalizedName });
        return NextResponse.json(tripType, { status: 201 });
    } catch (error) {
        console.error('Failed to create tripType:', error);
        return NextResponse.json({ message: 'Failed to create budget' }, { status: 500 });
    }
}

// Delete Api
export async function DELETE(request) {
    try {
        const id = new URL(request.url).searchParams.get('id');
        if (!id || !mongoose.Types.ObjectId.isValid(id)) {
            return NextResponse.json({ message: 'Invalid trip type ID' }, { status: 400 });
        }

        await connectDB();
        const tripType = await Budget.findByIdAndDelete(id);
        if (!tripType) {
            return NextResponse.json({ message: 'Budget not found' }, { status: 404 });
        }

        return NextResponse.json({ message: 'Budget deleted successfully' });
    } catch (error) {
        console.error('Failed to delete trip type:', error);
        return NextResponse.json({ message: 'Failed to delete trip type' }, { status: 500 });
    }
}