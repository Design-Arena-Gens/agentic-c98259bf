import { NextRequest, NextResponse } from 'next/server';
import { authenticateUser, getSystemUser, hasPermission, getAllSystemUsers } from '@/lib/storage';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { username, password } = body;

    if (!username || !password) {
      return NextResponse.json({
        success: false,
        error: 'Username and password are required',
        timestamp: new Date().toISOString()
      }, { status: 400 });
    }

    const user = authenticateUser(username, password);
    
    if (!user) {
      return NextResponse.json({
        success: false,
        error: 'Invalid credentials',
        timestamp: new Date().toISOString()
      }, { status: 401 });
    }

    // In a real app, generate a JWT token here
    const token = Buffer.from(`${username}:${Date.now()}`).toString('base64');

    return NextResponse.json({
      success: true,
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          permissions: user.permissions
        },
        token
      },
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Auth error:', error);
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
    const username = searchParams.get('username');
    const permission = searchParams.get('permission');

    if (username && permission) {
      const hasAccess = hasPermission(username, permission);
      return NextResponse.json({
        success: true,
        data: { hasPermission: hasAccess },
        timestamp: new Date().toISOString()
      });
    }

    if (username) {
      const user = getSystemUser(username);
      if (!user) {
        return NextResponse.json({
          success: false,
          error: 'User not found',
          timestamp: new Date().toISOString()
        }, { status: 404 });
      }
      return NextResponse.json({
        success: true,
        data: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          permissions: user.permissions
        },
        timestamp: new Date().toISOString()
      });
    }

    // Get all users (admin only in real app)
    const users = getAllSystemUsers().map(u => ({
      id: u.id,
      username: u.username,
      email: u.email,
      role: u.role,
      lastLogin: u.lastLogin
    }));

    return NextResponse.json({
      success: true,
      data: users,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Auth fetch error:', error);
    return NextResponse.json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
