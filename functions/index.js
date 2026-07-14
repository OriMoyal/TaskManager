const { onCall, HttpsError } = require("firebase-functions/v2/https");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore } = require("firebase-admin/firestore");

initializeApp();

/**
 * Deletes a Firebase Auth user. Callable only by admins.
 * Firestore cascade is handled by the client; this removes the Auth identity.
 */
exports.adminDeleteAuthUser = onCall({ region: "me-west1" }, async (request) => {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "Authentication required.");
  }

  const callerUid = request.auth.uid;
  const targetUserId = request.data?.userId;

  if (!targetUserId || typeof targetUserId !== "string") {
    throw new HttpsError("invalid-argument", "userId is required.");
  }

  if (callerUid === targetUserId) {
    throw new HttpsError("invalid-argument", "You cannot delete your own account.");
  }

  const db = getFirestore();
  const callerSnap = await db.collection("users").doc(callerUid).get();
  if (!callerSnap.exists || callerSnap.data()?.role !== "admin") {
    throw new HttpsError("permission-denied", "Admin access required.");
  }

  try {
    await getAuth().deleteUser(targetUserId);
  } catch (error) {
    if (error?.code === "auth/user-not-found") {
      return { success: true, alreadyDeleted: true };
    }
    throw new HttpsError("internal", error?.message || "Failed to delete Auth user.");
  }

  return { success: true };
});
