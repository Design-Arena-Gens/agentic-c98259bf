import { NextRequest, NextResponse } from 'next/server';
import { 
  validateUserDetails, 
  validateBookingPreferences,
  normalizeUserDetails,
  normalizeBookingPreferences 
} from '@/lib/validation';
import { analyzeIntent, generatePersonalizedResponse, calculateLeadScore } from '@/lib/ai-reasoning';
import { createBooking, getAllBookings, getBooking, updateBookingStatus, searchBookings } from '@/lib/storage';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // Extract user details and preferences
    const userInput = {
      firstName: body.firstName,
      lastName: body.lastName,
      email: body.email,
      phone: body.phone,
      company: body.company,
      role: body.role
    };

    const preferencesInput = {
      serviceType: body.serviceType,
      preferredDate: body.preferredDate,
      preferredTime: body.preferredTime,
      duration: body.duration,
      urgency: body.urgency,
      communicationChannel: body.communicationChannel,
      specialRequirements: body.specialRequirements,
      budget: body.budget,
      additionalNotes: body.additionalNotes
    };

    // Validate inputs
    const userErrors = validateUserDetails(userInput);
    const prefErrors = validateBookingPreferences(preferencesInput);
    
    if (userErrors.length > 0 || prefErrors.length > 0) {
      return NextResponse.json({
        success: false,
        error: 'Validation failed',
        errors: [...userErrors, ...prefErrors],
        timestamp: new Date().toISOString()
      }, { status: 400 });
    }

    // Normalize data
    const normalizedUser = normalizeUserDetails(userInput);
    const normalizedPreferences = normalizeBookingPreferences(preferencesInput);

    // AI Processing - Analyze Intent
    const aiReasoning = analyzeIntent(normalizedPreferences);

    // Generate Personalized Response
    const generatedResponse = generatePersonalizedResponse(
      normalizedUser,
      normalizedPreferences,
      aiReasoning
    );

    // Calculate Lead Score
    const leadScore = calculateLeadScore(normalizedUser, normalizedPreferences, aiReasoning);

    // Create Booking Record
    const booking = createBooking(
      normalizedUser,
      normalizedPreferences,
      aiReasoning,
      generatedResponse
    );

    return NextResponse.json({
      success: true,
      data: {
        id: booking.id,
        status: booking.status,
        user: booking.user,
        preferences: booking.preferences,
        aiReasoning: booking.aiReasoning,
        generatedResponse: booking.generatedResponse,
        leadScore,
        createdAt: booking.createdAt
      },
      timestamp: new Date().toISOString()
    }, { status: 201 });

  } catch (error) {
    console.error('Booking creation error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    const query = searchParams.get('q');

    if (id) {
      const booking = getBooking(id);
      if (!booking) {
        return NextResponse.json({
          success: false,
          error: 'Booking not found',
          timestamp: new Date().toISOString()
        }, { status: 404 });
      }
      return NextResponse.json({
        success: true,
        data: booking,
        timestamp: new Date().toISOString()
      });
    }

    if (query) {
      const results = searchBookings(query);
      return NextResponse.json({
        success: true,
        data: results,
        total: results.length,
        timestamp: new Date().toISOString()
      });
    }

    const bookings = getAllBookings();
    return NextResponse.json({
      success: true,
      data: bookings,
      total: bookings.length,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Booking fetch error:', error);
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
    const { id, status, actor = 'system' } = body;

    if (!id || !status) {
      return NextResponse.json({
        success: false,
        error: 'Booking ID and status are required',
        timestamp: new Date().toISOString()
      }, { status: 400 });
    }

    const validStatuses = ['pending', 'confirmed', 'cancelled', 'completed'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({
        success: false,
        error: 'Invalid status value',
        timestamp: new Date().toISOString()
      }, { status: 400 });
    }

    const updatedBooking = updateBookingStatus(id, status, actor);
    
    if (!updatedBooking) {
      return NextResponse.json({
        success: false,
        error: 'Booking not found',
        timestamp: new Date().toISOString()
      }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: updatedBooking,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Booking update error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
