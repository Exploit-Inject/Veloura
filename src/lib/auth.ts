import { betterAuth } from "better-auth";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { nextCookies } from "better-auth/next-js";
import { getDatabaseInstance, getMongoClientInstance } from "@/lib/mongodb";

function createAuth() {
  const secret = process.env.BETTER_AUTH_SECRET;
  const baseURL = process.env.BETTER_AUTH_URL;

  if (!secret) {
    throw new Error(
      "Missing BETTER_AUTH_SECRET environment variable. Please configure it in your .env file."
    );
  }

  const client = getMongoClientInstance();
  const db = getDatabaseInstance();

  return betterAuth({
    secret,
    baseURL,
    database: mongodbAdapter(db, {
      client,
      usePlural: true,
    }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
    },
    user: {
      additionalFields: {
        role: {
          type: "string",
          required: false,
          defaultValue: "CUSTOMER",
          input: false, // Prevents public users from setting administrative roles
        },
        isActive: {
          type: "boolean",
          required: false,
          defaultValue: true,
          input: false,
        },
        phone: {
          type: "string",
          required: false,
          input: true,
        },
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 days
      updateAge: 60 * 60 * 24, // 1 day
      cookieCache: {
        enabled: true,
        maxAge: 60 * 5, // 5 minutes
      },
    },
    plugins: [nextCookies()],
  });
}

type AuthInstance = ReturnType<typeof createAuth>;

let cachedAuth: AuthInstance | undefined;

export function getAuth(): AuthInstance {
  if (!cachedAuth) {
    cachedAuth = createAuth();
  }
  return cachedAuth;
}

export const auth: AuthInstance = new Proxy(
  (() => {}) as unknown as AuthInstance,
  {
    get(_target, prop, receiver) {
      const instance = getAuth();
      const value = Reflect.get(instance as object, prop, receiver);
      return typeof value === "function" ? value.bind(instance) : value;
    },
    apply(_target, thisArg, argArray) {
      const instance = getAuth() as unknown as (...args: unknown[]) => unknown;
      return Reflect.apply(instance, thisArg, argArray);
    },
  }
);

export type Session = AuthInstance["$Infer"]["Session"];
