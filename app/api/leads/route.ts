import { NextRequest, NextResponse } from 'next/server';
import { createLead, getAllLeads, getLead, updateLeadStatus, addLeadNote } from '@/lib/storage';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      const lead = getLead(id);
      if (!lead) {
        return NextResponse.json({
          success: false,
          error: 'Lead not found',
          timestamp: new Date().toISOString()
        }, { status: 404 });
      }
      return NextResponse.json({
        success: true,
        data: lead,
        timestamp: new Date().toISOString()
      });
    }

    const leads = getAllLeads();
    return NextResponse.json({
      success: true,
      data: leads,
      total: leads.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Leads fetch error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { bookingId, score } = body;

    if (!bookingId || score === undefined) {
      return NextResponse.json({
        success: false,
        error: 'Booking ID and score are required',
        timestamp: new Date().toISOString()
      }, { status: 400 });
    }

    const lead = createLead(bookingId, score);

    return NextResponse.json({
      success: true,
      data: lead,
      timestamp: new Date().toISOString()
    }, { status: 201 });

  } catch (error) {
    console.error('Lead creation error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { id, status, note } = body;

    if (!id) {
      return NextResponse.json({
        success: false,
        error: 'Lead ID is required',
        timestamp: new Date().toISOString()
      }, { status: 400 });
    }

    if (status) {
      const validStatuses = ['new', 'contacted', 'qualified', 'converted', 'lost'];
      if (!validStatuses.includes(status)) {
        return NextResponse.json({
          success: false,
          error: 'Invalid status value',
          timestamp: new Date().toISOString()
        }, { status: 400 });
      }

      const updatedLead = updateLeadStatus(id, status);
      if (!updatedLead) {
        return NextResponse.json({
          success: false,
          error: 'Lead not found',
          timestamp: new Date().toISOString()
        }, { status: 404 });
      }

      return NextResponse.json({
        success: true,
        data: updatedLead,
        timestamp: new Date().toISOString()
      });
    }

    if (note) {
      const success = addLeadNote(id, note);
      if (!success) {
        return NextResponse.json({
          success: false,
          error: 'Lead not found',
          timestamp: new Date().toISOString()
        }, { status: 404 });
      }

      const lead = getLead(id);
      return NextResponse.json({
        success: true,
        data: lead,
        timestamp: new Date().toISOString()
      });
    }

    return NextResponse.json({
      success: false,
      error: 'No update parameters provided',
      timestamp: new Date().toISOString()
    }, { status: 400 });

  } catch (error) {
    console.error('Lead update error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
