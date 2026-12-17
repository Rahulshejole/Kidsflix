import { Router, Request, Response, NextFunction } from "express";
import * as admin from "firebase-admin";

const router = Router();
let adminReady = admin.apps.length > 0;

const initializeFirebaseAdmin = () => {
  if (admin.apps.length > 0) {
    adminReady = true;
    return;
  }

  if (!process.env.FIREBASE_SERVICE_ACCOUNT_KEY?.trim()) {
    console.warn(
      "Firebase Admin initialization skipped: FIREBASE_SERVICE_ACCOUNT_KEY is missing"
    );
    adminReady = false;
    return;
  }

  try {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      projectId: process.env.FIREBASE_PROJECT_ID,
    });
    adminReady = true;
  } catch {
    adminReady = false;
    console.warn("Firebase Admin configuration is invalid");
  }
};

initializeFirebaseAdmin();

const ensureAdminReady = (res: Response) => {
  if (adminReady) return true;

  res.status(503).json({
    error: "Firebase Admin is not configured on this server",
  });
  return false;
};

router.post("/verify-token", async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!ensureAdminReady(res)) return;

    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ error: "ID token is required" });
    }

    const decodedToken = await admin.auth().verifyIdToken(idToken);

    res.json({
      verified: true,
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name,
    });
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "auth/argument-error" || code === "auth/id-token-expired" || code === "auth/invalid-id-token") {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    next(error);
  }
});

router.get("/profile", async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!ensureAdminReady(res)) return;

    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing or invalid authorization header" });
    }

    const idToken = authHeader.substring(7);
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    const user = await admin.auth().getUser(decodedToken.uid);

    res.json({
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      createdAt: user.metadata.creationTime,
    });
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "auth/argument-error" || code === "auth/id-token-expired" || code === "auth/invalid-id-token") {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    next(error);
  }
});

router.put("/profile", async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!ensureAdminReady(res)) return;

    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Missing or invalid authorization header" });
    }

    const idToken = authHeader.substring(7);
    const decodedToken = await admin.auth().verifyIdToken(idToken);

    const { displayName, photoURL } = req.body as {
      displayName?: string;
      photoURL?: string;
    };

    const updates: admin.auth.UpdateRequest = {};

    if (typeof displayName === "string") {
      updates.displayName = displayName;
    }

    if (typeof photoURL === "string") {
      updates.photoURL = photoURL;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ error: "No profile fields provided" });
    }

    await admin.auth().updateUser(decodedToken.uid, updates);
    const updatedUser = await admin.auth().getUser(decodedToken.uid);

    res.json({
      uid: updatedUser.uid,
      email: updatedUser.email,
      displayName: updatedUser.displayName,
      photoURL: updatedUser.photoURL,
    });
  } catch (error) {
    const code = (error as { code?: string } | null)?.code;
    if (code === "auth/argument-error" || code === "auth/id-token-expired" || code === "auth/invalid-id-token") {
      return res.status(401).json({ error: "Invalid or expired token" });
    }

    next(error);
  }
});

export default router;