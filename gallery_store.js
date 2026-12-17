import { auth, db, appId } from "./firebase_app.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import {
  Bytes, collection, doc, getDoc, onSnapshot, serverTimestamp, writeBatch
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";

const posts = collection(db, "artifacts", appId, "galleryPosts");
const photoRef = post => doc(post, "media", "photo");
const jpegURL = bytes => "data:image/jpeg;base64," + bytes.toBase64();

export function connect(onLogin, onPosts, onFailure) {
  let stop;
  onAuthStateChanged(auth, user => {
    stop?.();
    if (!user) {
      location.replace("index.html");
      return;
    }
    const profile = doc(db, "artifacts", appId, "users", user.uid, "profiles", "userProfile");
    onLogin(user.uid, getDoc(profile).then(snapshot => snapshot.data()).catch(() => null));
    // Listen to descriptions and small previews only. Fetch the large JPEG on demand.
    stop = onSnapshot(posts, { includeMetadataChanges: true }, snapshot => {
      if (snapshot.metadata.fromCache || snapshot.metadata.hasPendingWrites) return;
      const works = [];
      for (const item of snapshot.docs) {
        const data = item.data({ serverTimestamps: "estimate" });
        if (!(data.preview instanceof Bytes) || typeof data.room !== "string" ||
            !Number.isInteger(data.number) || typeof data.title !== "string" ||
            !data.createdAt?.toDate) continue;
        works.push({ ...data, id: item.id, preview: jpegURL(data.preview), date: data.createdAt.toDate() });
      }
      onPosts(works);
    }, onFailure);
  }, onFailure);
}

export async function publish(fields, image) {
  const post = doc(posts);
  const batch = writeBatch(db);
  batch.set(post, {
    ...fields, owner: auth.currentUser.uid, createdAt: serverTimestamp(),
    preview: Bytes.fromUint8Array(image.preview)
  });
  batch.set(photoRef(post), { jpeg: Bytes.fromUint8Array(image.jpeg) });
  await batch.commit();
}

export async function loadPhoto(id) {
  const photo = await getDoc(photoRef(doc(posts, id)));
  return jpegURL(photo.data().jpeg);
}

export function removePost(id) {
  const post = doc(posts, id);
  const batch = writeBatch(db);
  batch.delete(photoRef(post));
  batch.delete(post);
  return batch.commit();
}
