/**
 * Realm Database Schemas
 * Defines the data models for offline storage
 */

export class UserSchema {
  _id!: string; // Primary key
  email!: string;
  name!: string;
  id!: string; // User ID from auth
  createdAt!: Date;
  updatedAt!: Date;

  static schema = {
    name: "User",
    primaryKey: "_id",
    properties: {
      _id: "string",
      email: "string",
      name: "string",
      id: "string",
      createdAt: "date",
      updatedAt: "date",
    },
  };
}

export class AuthSessionSchema {
  _id!: string; // Primary key
  userId!: string;
  token!: string;
  email!: string;
  isActive!: boolean;
  createdAt!: Date;
  expiresAt!: Date;
  lastSyncedAt!: Date;

  static schema = {
    name: "AuthSession",
    primaryKey: "_id",
    properties: {
      _id: "string",
      userId: "string",
      token: "string",
      email: "string",
      isActive: "bool",
      createdAt: "date",
      expiresAt: "date",
      lastSyncedAt: "date",
    },
  };
}

export class OfflineActionSchema {
  _id!: string; // Primary key
  actionType!: string; // "login", "signup", "logout", "updateProfile"
  payload!: string; // JSON stringified payload
  status!: string; // "pending", "synced", "failed"
  createdAt!: Date;
  syncedAt?: Date;
  error?: string;

  static schema = {
    name: "OfflineAction",
    primaryKey: "_id",
    properties: {
      _id: "string",
      actionType: "string",
      payload: "string",
      status: "string",
      createdAt: "date",
      syncedAt: "date?",
      error: "string?",
    },
  };
}

export const realmSchemas = [
  UserSchema.schema,
  AuthSessionSchema.schema,
  OfflineActionSchema.schema,
];
