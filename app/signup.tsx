import React, { useState } from "react";
import {
  ScrollView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { signupUser, clearError } from "@/lib/redux/authSlice";
import { useRealmAuthSession, useRealmUser } from "@/hooks/use-realm-operations";
import { store } from "@/lib/redux/store";

export default function SignupScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading, error, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  React.useEffect(() => {
    if (isAuthenticated) {
      router.replace("/(tabs)");
    }
  }, [isAuthenticated]);

  const validateForm = () => {
    if (!email.trim()) {
      setValidationError("Email is required");
      return false;
    }
    if (!email.includes("@")) {
      setValidationError("Invalid email format");
      return false;
    }
    if (!password.trim()) {
      setValidationError("Password is required");
      return false;
    }
    if (password.length < 6) {
      setValidationError("Password must be at least 6 characters");
      return false;
    }
    if (!confirmPassword.trim()) {
      setValidationError("Please confirm your password");
      return false;
    }
    if (password !== confirmPassword) {
      setValidationError("Passwords do not match");
      return false;
    }
    setValidationError(null);
    return true;
  };

  const { saveSession } = useRealmAuthSession();
  const { saveUser } = useRealmUser();

  const handleSignup = async () => {
    if (!validateForm()) return;

    dispatch(clearError());
    const result = await dispatch(
      signupUser({
        email: email.trim(),
        password,
        confirmPassword,
      })
    );

    if (signupUser.fulfilled.match(result)) {
      // Save to Realm for offline access
      try {
        const state = store.getState();
        const { user, token } = state.auth;
        
        if (user && token) {
          // Save user data
          await saveUser({
            id: user.id,
            email: user.email,
            name: user.name,
          });
          
          // Save auth session
          await saveSession({
            userId: user.id,
            token: token,
            email: user.email,
          });
          
          console.log("✓ New user data saved to Realm");
        }
      } catch (err) {
        console.warn("Failed to save to Realm:", err);
        // Don't block signup if Realm save fails
      }
      
      router.replace("/(tabs)");
    }
  };

  const handleLogin = () => {
    router.back();
  };

  const displayError = validationError || error;

  return (
    <ScreenContainer className="bg-background">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        className="flex-1 justify-center px-6 py-8"
      >
        <View className="gap-8">
          {/* Header */}
          <View className="items-center gap-2">
            <Text className="text-4xl font-bold text-foreground">
              Create Account
            </Text>
            <Text className="text-base text-muted text-center">
              Sign up to get started
            </Text>
          </View>

          {/* Error Message */}
          {displayError && (
            <View className="bg-error/10 border border-error rounded-lg p-3">
              <Text className="text-error text-sm font-medium">{displayError}</Text>
            </View>
          )}

          {/* Form */}
          <View className="gap-4">
            {/* Email Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Email
              </Text>
              <TextInput
                className="border border-border rounded-lg px-4 py-3 text-foreground bg-surface"
                placeholder="Enter your email"
                placeholderTextColor="#687076"
                value={email}
                onChangeText={setEmail}
                editable={!loading}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Password Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Password
              </Text>
              <TextInput
                className="border border-border rounded-lg px-4 py-3 text-foreground bg-surface"
                placeholder="Enter your password"
                placeholderTextColor="#687076"
                value={password}
                onChangeText={setPassword}
                editable={!loading}
                secureTextEntry
              />
            </View>

            {/* Confirm Password Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                Confirm Password
              </Text>
              <TextInput
                className="border border-border rounded-lg px-4 py-3 text-foreground bg-surface"
                placeholder="Confirm your password"
                placeholderTextColor="#687076"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                editable={!loading}
                secureTextEntry
              />
            </View>
          </View>

          {/* Signup Button */}
          <TouchableOpacity
            onPress={handleSignup}
            disabled={loading}
            className="bg-primary rounded-lg py-3 items-center active:opacity-80"
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-white font-semibold text-base">
                Create Account
              </Text>
            )}
          </TouchableOpacity>

          {/* Login Link */}
          <View className="flex-row justify-center gap-2">
            <Text className="text-muted">Already have an account?</Text>
            <TouchableOpacity onPress={handleLogin} disabled={loading}>
              <Text className="text-primary font-semibold">Login</Text>
            </TouchableOpacity>
          </View>

          {/* Offline Info */}
          <View className="bg-surface rounded-lg p-4 gap-2">
            <Text className="text-xs font-semibold text-muted uppercase">
              Offline Storage
            </Text>
            <Text className="text-xs text-foreground">
              💾 Your account data is automatically saved locally for offline access
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
