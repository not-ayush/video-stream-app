"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.setVideo = setVideo;
exports.isVideoNew = isVideoNew;
const firebase_admin_1 = require("firebase-admin");
const app_1 = require("firebase-admin/app");
const firestore_1 = require("firebase-admin/firestore");
// Initialize Firebase Admin with service account from environment
const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
if (serviceAccountJson) {
    const serviceAccount = JSON.parse(serviceAccountJson);
    (0, app_1.initializeApp)({
        credential: firebase_admin_1.credential.cert(serviceAccount),
    });
}
else {
    // Fallback to application default credentials for local development
    (0, app_1.initializeApp)({
        credential: firebase_admin_1.credential.applicationDefault(),
    });
}
const firestore = new firestore_1.Firestore();
const videoCollectionId = "videos";
async function getVideo(videoId) {
    const snapshot = await firestore.collection(videoCollectionId).doc(videoId).get();
    return snapshot.data() ?? {};
}
function setVideo(videoId, video) {
    return firestore.collection(videoCollectionId).doc(videoId).set(video, { merge: true });
}
async function isVideoNew(videoId) {
    const video = await getVideo(videoId);
    return video?.status === undefined;
}
