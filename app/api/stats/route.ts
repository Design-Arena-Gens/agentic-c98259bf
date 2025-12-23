import { NextRequest, NextResponse } from 'next/server';
import { getBookingStats, getLeadStats } from '@/lib/storage';

export async function GET(request: NextRequest) {
  try {
    const bookingStats = getBookingStats();
    const leadStats = getLeadStats();

    return NextResponse.json({
      success: true,
      data: {
        bookings: bookingStats,
        leads: leadStats,
        summary: {
          totalBookings: bookingStats.total,
          totalLeads: leadStats.total,
          conversionRate: leadStats.total > 0 
            ? ((leadStats.byStatus.converted || 0) / leadStats.total * 100).toFixed(1)
            : '0.0',
          pendingActions: bookingStats.pending,
          averageLeadScore: leadStats.averageScore
        }
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Stats fetch error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
