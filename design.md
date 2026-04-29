# Auth Redux App - Design Plan

## Overview
A React Native authentication app with Login and Signup screens, Redux Toolkit state management, and a mock API service layer.

## Screen List

1. **Login Screen** - Email/password login with error handling
2. **Signup Screen** - Email/password registration with validation
3. **Home Screen** - Authenticated user dashboard with logout option
4. **Splash Screen** - App initialization and authentication check

## Primary Content and Functionality

### Login Screen
- Email input field
- Password input field
- "Login" button
- "Don't have an account? Sign up" link
- Error message display
- Loading state during API call

### Signup Screen
- Email input field
- Password input field
- Confirm password input field
- "Create Account" button
- "Already have an account? Login" link
- Validation error messages
- Loading state during API call

### Home Screen
- Welcome message with user email
- User profile section
- "Logout" button
- Loading state handling

## Key User Flows

1. **Login Flow**
   - User enters email and password
   - Taps "Login" button
   - Mock API validates credentials
   - On success: Navigate to Home screen
   - On error: Display error message

2. **Signup Flow**
   - User enters email, password, and confirm password
   - Taps "Create Account" button
   - Mock API creates user account
   - On success: Navigate to Home screen
   - On error: Display validation error

3. **Logout Flow**
   - User taps "Logout" button on Home screen
   - Redux state is cleared
   - Navigate back to Login screen

4. **Session Persistence**
   - On app launch, check if user is authenticated
   - If authenticated, navigate to Home screen
   - If not, show Login screen

## Color Choices

- **Primary**: #0a7ea4 (Blue - main action color)
- **Background**: #ffffff (Light) / #151718 (Dark)
- **Surface**: #f5f5f5 (Light) / #1e2022 (Dark)
- **Foreground**: #11181C (Light) / #ECEDEE (Dark)
- **Muted**: #687076 (Light) / #9BA1A6 (Dark)
- **Error**: #EF4444 (Light) / #F87171 (Dark)
- **Success**: #22C55E (Light) / #4ADE80 (Dark)

## Layout Specifications

- Portrait orientation (9:16 aspect ratio)
- One-handed usage with thumb-reachable buttons
- Minimum touch target size: 44x44 points
- Padding: 16px from screen edges
- Gap between form fields: 12px
- Button height: 48px
- Form inputs: 44px height with 12px padding
