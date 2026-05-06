import React, { useEffect } from "react";
import { ScrollView, Text, View, TouchableOpacity, ActivityIndicator } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useAppDispatch, useAppSelector } from "@/lib/redux/hooks";
import { logoutUser } from "@/lib/redux/authSlice";

export default function HomeScreen() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { user, isAuthenticated, loading } = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace("/SearchUsersScreen");
    }
  }, [isAuthenticated]);

  const handleLogout = async () => {
    const result = await dispatch(logoutUser());
    if (logoutUser.fulfilled.match(result)) {
      router.replace("/login");
    }
  };

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#0a7ea4" />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="p-6">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="flex-1">
        <View className="flex-1 gap-8">
          {/* Header */}
          <View className="items-center gap-2">
            <Text className="text-4xl font-bold text-foreground">Welcome Back!</Text>
            <Text className="text-base text-muted text-center">
              You are successfully logged in
            </Text>
          </View>

          {/* User Profile Card */}
          <View className="w-full bg-surface rounded-2xl p-6 border border-border gap-4">
            <Text className="text-lg font-semibold text-foreground">User Profile</Text>

            {/* User Info */}
            <View className="gap-3">
              <View className="gap-1">
                <Text className="text-sm font-medium text-muted">Name</Text>
                <Text className="text-base text-foreground">{user?.name || "N/A"}</Text>
              </View>

              <View className="gap-1">
                <Text className="text-sm font-medium text-muted">Email</Text>
                <Text className="text-base text-foreground">{user?.email || "N/A"}</Text>
              </View>

              <View className="gap-1">
                <Text className="text-sm font-medium text-muted">User ID</Text>
                <Text className="text-base text-foreground font-mono">{user?.id || "N/A"}</Text>
              </View>
            </View>
          </View>

          {/* Info Card */}
          <View className="w-full bg-primary/10 rounded-2xl p-6 border border-primary/20 gap-2">
            <Text className="text-sm font-semibold text-primary uppercase">Info</Text>
            <Text className="text-sm text-foreground leading-relaxed">
              This is a demo app with Redux Toolkit state management and a mock authentication service. Your session is persisted locally.
            </Text>
          </View>

          {/* Logout Button */}
          <TouchableOpacity
            onPress={handleLogout}
            disabled={loading}
            className="bg-error rounded-lg py-3 items-center active:opacity-80"
          >
            {loading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-white font-semibold text-base">Logout</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
