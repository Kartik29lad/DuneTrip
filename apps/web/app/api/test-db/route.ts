import { NextResponse } from 'next/server';
import dbConnect from '@/middleware/dbConnect';
import mongoose from 'mongoose';

export async function GET() {
  try {
    await dbConnect();
    return NextResponse.json({ 
      success: true, 
      state: mongoose.connection.readyState,
      db: mongoose.connection.name 
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
