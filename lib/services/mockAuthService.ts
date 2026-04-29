/**
 * Mock Authentication Service
 * Simulates API calls for login and signup without a real backend
 */

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  success: boolean;
  user?: {
    id: string;
    email: string;
    name: string;
  };
  token?: string;
  error?: string;
}

// Mock user database
const mockUsers: Array<{
  id: string;
  email: string;
  password: string;
  name: string;
}> = [
  {
    id: "1",
    email: "demo@example.com",
    password: "password123",
    name: "Demo User",
  },
];

/**
 * Mock login service
 * Validates credentials against mock database
 */
export const mockLoginService = async (
  credentials: AuthCredentials
): Promise<AuthResponse> => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const { email, password } = credentials;

  // Validation
  if (!email || !password) {
    return {
      success: false,
      error: "Email and password are required",
    };
  }

  if (!email.includes("@")) {
    return {
      success: false,
      error: "Invalid email format",
    };
  }

  // Find user in mock database
  const user = mockUsers.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    return {
      success: false,
      error: "Invalid email or password",
    };
  }

  // Return successful response with mock token
  return {
    success: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
    },
    token: `mock_token_${user.id}_${Date.now()}`,
  };
};

/**
 * Mock signup service
 * Creates a new user in mock database
 */
export const mockSignupService = async (
  credentials: AuthCredentials & { confirmPassword: string }
): Promise<AuthResponse> => {
  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 1000));

  const { email, password, confirmPassword } = credentials;

  // Validation
  if (!email || !password || !confirmPassword) {
    return {
      success: false,
      error: "All fields are required",
    };
  }

  if (!email.includes("@")) {
    return {
      success: false,
      error: "Invalid email format",
    };
  }

  if (password.length < 6) {
    return {
      success: false,
      error: "Password must be at least 6 characters",
    };
  }

  if (password !== confirmPassword) {
    return {
      success: false,
      error: "Passwords do not match",
    };
  }

  // Check if user already exists
  const existingUser = mockUsers.find((u) => u.email === email);
  if (existingUser) {
    return {
      success: false,
      error: "Email already registered",
    };
  }

  // Create new user
  const newUser = {
    id: String(mockUsers.length + 1),
    email,
    password,
    name: email.split("@")[0],
  };

  mockUsers.push(newUser);

  return {
    success: true,
    user: {
      id: newUser.id,
      email: newUser.email,
      name: newUser.name,
    },
    token: `mock_token_${newUser.id}_${Date.now()}`,
  };
};

/**
 * Mock logout service
 * Clears user session (in real app, would invalidate token on server)
 */
export const mockLogoutService = async (): Promise<AuthResponse> => {
  await new Promise((resolve) => setTimeout(resolve, 500));
  return {
    success: true,
  };
};
