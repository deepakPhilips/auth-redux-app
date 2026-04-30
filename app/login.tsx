import React, { useState } from "react";
import {
  ScrollView,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { loginUser, clearError } from "@/lib/redux/authSlice";
import { useRealmAuthSession, useRealmUser } from "@/hooks/use-realm-operations";
import NetInfo from "@react-native-community/netinfo";
import { store } from "@/lib/redux/store";

export default function LoginScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading, error, isAuthenticated } = useAppSelector(
    (state) => state.auth
  );

  const [email, setEmail] = useState("demo@example.com");
  const [password, setPassword] = useState("password123");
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
    setValidationError(null);
    return true;
  };

  const { saveSession } = useRealmAuthSession();
  const { saveUser } = useRealmUser();

  const handleLogin = async () => {
    if (!validateForm()) return;

    dispatch(clearError());
    const result = await dispatch(
      loginUser({ email: email.trim(), password })
    );

    if (loginUser.fulfilled.match(result)) {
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
          
          console.log("✓ User data saved to Realm");
        }
      } catch (err) {
        console.warn("Failed to save to Realm:", err);
        // Don't block login if Realm save fails
      }
      
      router.replace("/(tabs)");
    }
  };

  const handleSignup = () => {
    router.push("/signup");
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
            <Text className="text-4xl font-bold text-foreground">Welcome</Text>
            <Text className="text-base text-muted text-center">
              Sign in to your account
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
          </View>

          {/* Login Button */}
          <TouchableOpacity
            onPress={handleLogin}
            disabled={loading}
            className="bg-primary rounded-lg py-3 items-center active:opacity-80"
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-white font-semibold text-base">Login</Text>
            )}
          </TouchableOpacity>

          {/* Signup Link */}
          <View className="flex-row justify-center gap-2">
            <Text className="text-muted">Don't have an account?</Text>
            <TouchableOpacity onPress={handleSignup} disabled={loading}>
              <Text className="text-primary font-semibold">Sign up</Text>
            </TouchableOpacity>
          </View>

          {/* Demo Credentials */}
          <View className="bg-surface rounded-lg p-4 gap-2">
            <Text className="text-xs font-semibold text-muted uppercase">
              Demo Credentials
            </Text>
            <Text className="text-sm text-foreground">
              Email: demo@example.com
            </Text>
            <Text className="text-sm text-foreground">Password: password123</Text>
            <Text className="text-xs text-muted mt-2">
              💾 Your data is automatically saved offline for access without internet
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
