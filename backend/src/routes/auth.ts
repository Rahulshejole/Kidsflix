import { Router, Request, Response, NextFunction } from 'express';
import * as admin from 'firebase-admin';

const router = Router();

const initializeFirebaseAdmin = () => {
  if (!admin.apps.length && process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
    try {
      const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: process.env.FIREBASE_PROJECT_ID,
      });
    } catch (error) {
      console.warn('Firebase Admin initialization skipped or failed:', error);
    }
  } else {
    console.warn('Firebase Admin initialization skipped: FIREBASE_SERVICE_ACCOUNT_KEY is missing');
  }
};

initializeFirebaseAdmin();

/**
 * Verify Firebase ID token
 * POST /api/auth/verify-token
 * Body: { idToken: "..." }
 */
router.post('/verify-token', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({ error: 'ID token is required' });
    }

    // Verify token with Firebase Admin
    const decodedToken = await admin.auth().verifyIdToken(idToken);

    res.json({
      verified: true,
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name,
    });
  } catch (error: any) {
    next(error);
  }
});

/**
 * Get user profile
 * GET /api/auth/profile
 * Headers: { Authorization: "Bearer <idToken>" }
 */
router.get('/profile', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid authorization header' });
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
  } catch (error: any) {
    next(error);
  }
});

/**
 * Update user profile
 * PUT /api/auth/profile
 * Headers: { Authorization: "Bearer <idToken>" }
 * Body: { displayName: "...", photoURL: "..." }
 */
router.put('/profile', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Missing or invalid authorization header' });
    }

    const idToken = authHeader.substring(7);
    const decodedToken = await admin.auth().verifyIdToken(idToken);

    const { displayName, photoURL } = req.body;

    await admin.auth().updateUser(decodedToken.uid, {
      displayName,
      photoURL,
    });

    const updatedUser = await admin.auth().getUser(decodedToken.uid);

    res.json({
      uid: updatedUser.uid,
      email: updatedUser.email,
      displayName: updatedUser.displayName,
      photoURL: updatedUser.photoURL,
    });
  } catch (error: any) {
    next(error);
  }
});

export default router;
