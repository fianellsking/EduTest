const $ = id => document.getElementById(id);
const roomOrder = new Intl.Collator("th", { numeric: true });
const dateFormat = new Intl.DateTimeFormat("th-TH", {
  dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Bangkok"
});
const pageSize = 12;
let store, uid, profile, selectedImage, viewing;
let posts = [];
let visible = pageSize;
let mine = false;
let imageVersion = 0;
let noticeTimer;
let pending = false;
let boardState = "loading";

function connectionStatus() {
  $("connection").textContent = !navigator.onLine
    ? "อินเทอร์เน็ตขาดการเชื่อมต่อ บอร์ดจะอัปเดตเมื่อกลับมาออนไลน์"
    : pending ? "กำลังรอการยืนยันจากเซิร์ฟเวอร์ กรุณาเปิดหน้านี้ไว้" : "";
}
window.addEventListener("offline", connectionStatus);
window.addEventListener("online", connectionStatus);
connectionStatus();
setTimeout(() => {
  if (boardState === "loading") showState("ยังเชื่อมต่อบอร์ดไม่ได้", "ตรวจสอบอินเทอร์เน็ตแล้วลองอีกครั้ง", true);
}, 15000);

function normalizeRoom(value) {
  const room = String(value ?? "").trim().replace(/\s+/g, " ")
    .replace(/[๐-๙]/g, n => n.charCodeAt(0) - 3664);
  const parts = room.match(/^(?:ม(?:ัธยมศึกษาปีที่)?\.?\s*)?([1-6])\s*\/\s*0*(\d{1,3})$/);
  return parts ? 'ม.' + parts[1] + '/' + Number(parts[2]) : room;
}

function notify(message) {
  clearTimeout(noticeTimer);
  $("notice").textContent = message;
  noticeTimer = setTimeout(() => { $("notice").textContent = ""; }, 3500);
}

function showState(title, hint, failed = false) {
  $("placeholder").hidden = false;
  $("state").textContent = title;
  $("hint").textContent = hint;
  $("retry").hidden = !failed;
  $("reset").hidden = failed || (!mine && !$("room").value);
}

function failed(error) {
  boardState = "failed";
  $("createPost").disabled = true;
  $("posts").replaceChildren();
  $("count").textContent = "";
  $("more").hidden = true;
  showState("ยังเปิดบอร์ดไม่ได้", error.code === "permission-denied"
    ? "บัญชีนี้ยังไม่มีสิทธิ์เข้าถึงบอร์ด กรุณาแจ้งผู้ดูแลให้ตรวจสอบสิทธิ์ Firestore"
    : "ตรวจสอบการเชื่อมต่ออินเทอร์เน็ตแล้วลองอีกครั้ง", true);
}

function byline(post) {
  return post.room + " · เลขที่ " + post.number;
}

function render() {
  if (boardState !== "ready") return;
  const room = $("room").value;
  const order = $("sort").value;
  const filtered = posts.filter(p => (!mine || p.owner === uid) && (!room || p.room === room));
  filtered.sort((a, b) => {
    if (order === "recent") return b.date - a.date;
    return (a.number - b.number) * (order === "asc" ? 1 : -1)
      || roomOrder.compare(a.room, b.room) || b.date - a.date;
  });
  $("count").textContent = filtered.length ? filtered.length + " ผลงาน" : "";
  $("posts").replaceChildren();
  $("more").hidden = filtered.length <= visible;
  $("placeholder").hidden = !!filtered.length;
  if (!filtered.length) {
    if (room) showState("ไม่พบผลงานในห้องนี้", "ลองเลือกห้องอื่นหรือดูผลงานทั้งหมด");
    else showState(mine ? "คุณยังไม่ได้แชร์ผลงาน" : "บอร์ดยังว่างอยู่",
      "กด “แชร์ผลงาน” เพื่อเพิ่มรูปแรกของคุณ");
    return;
  }
  for (const post of filtered.slice(0, visible)) {
    const card = $("card").content.firstElementChild.cloneNode(true);
    card.querySelector("img").src = post.preview;
    card.querySelector(".student").textContent = byline(post);
    card.querySelector(".owner").hidden = post.owner !== uid;
    card.querySelector("strong").textContent = post.title;
    const time = card.querySelector("time");
    time.dateTime = post.date.toISOString();
    time.textContent = dateFormat.format(post.date);
    card.onclick = () => openPost(post);
    $("posts").append(card);
  }
}

function receive(items) {
  boardState = "ready";
  $("retry").hidden = true;
  posts = items;
  const previous = $("room").value;
  const rooms = [...new Set(posts.map(p => p.room))].sort(roomOrder.compare);
  $("room").replaceChildren(new Option("ทุกห้อง", ""));
  for (const name of rooms) $("room").add(new Option(name, name));
  if (rooms.includes(previous)) $("room").value = previous;
  $("createPost").disabled = pending;
  render();
}

function filter(onlyMine) {
  mine = onlyMine;
  $("mine").setAttribute("aria-pressed", String(mine));
  $("all").setAttribute("aria-pressed", String(!mine));
  visible = pageSize;
  render();
}

$("all").onclick = () => filter(false);
$("mine").onclick = () => filter(true);
$("room").onchange = $("sort").onchange = () => filter(mine);
$("reset").onclick = () => { $("room").value = ""; filter(false); };
$("retry").onclick = () => location.reload();
$("more").onclick = () => {
  visible += pageSize;
  render();
  $("posts").children[visible - pageSize]?.focus({ preventScroll: true });
};

// Re-encode pixels only. Photos may be transparent or contain camera metadata.
async function jpeg(bitmap, edge, budget, quality) {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  let scale = Math.min(1, edge / Math.max(bitmap.width, bitmap.height));
  for (let attempt = 0; attempt < 8; attempt++) {
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/jpeg", quality));
    if (!blob) break;
    if (blob.size <= budget) return new Uint8Array(await blob.arrayBuffer());
    scale *= .83;
    quality = Math.max(.68, quality - .07);
  }
  throw new Error("Image compression failed");
}

function preview(image) {
  const img = $("preview");
  if (img.src) URL.revokeObjectURL(img.src);
  img.removeAttribute("src");
  img.hidden = !image;
  if (image) img.src = URL.createObjectURL(new Blob([image.jpeg], { type: "image/jpeg" }));
  selectedImage = image;
  $("publish").disabled = !image;
  $("pickLabel").textContent = image ? "เปลี่ยนรูป" : "เลือกรูปภาพ";
}

$("picture").onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = "";
  const version = ++imageVersion;
  preview(null);
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 10 * 1024 * 1024) {
    $("formError").textContent = "กรุณาเลือกไฟล์ JPG, PNG หรือ WebP ขนาดไม่เกิน 10 MB";
    return;
  }
  $("formError").textContent = "";
  $("pickLabel").textContent = "กำลังเตรียมรูป…";
  let bitmap;
  try {
    bitmap = await createImageBitmap(file);
    const image = {
      jpeg: await jpeg(bitmap, 2048, 720000, .9),
      preview: await jpeg(bitmap, 480, 32000, .8)
    };
    if (version === imageVersion) preview(image);
  } catch {
    if (version !== imageVersion) return;
    preview(null);
    $("formError").textContent = "เปิดรูปนี้ไม่ได้ ลองเลือกรูปอื่น";
  } finally {
    bitmap?.close();
  }
};

function fillProfile() {
  if (!profile) return;
  if (!$("classroom").value) $("classroom").value = normalizeRoom(profile.class);
  if (!$("studentNumber").value) $("studentNumber").value = profile.number ?? "";
}

$("createPost").onclick = () => {
  $("postForm").reset();
  $("formError").textContent = "";
  fillProfile();
  $("composer").showModal();
};
$("composer").onclose = () => { imageVersion++; preview(null); };
document.querySelectorAll(".eb-modal-close").forEach(button => {
  button.onclick = () => button.closest("dialog").close();
});

$("postForm").onsubmit = async event => {
  event.preventDefault();
  if (pending) return;
  if (!navigator.onLine) {
    $("formError").textContent = "เชื่อมต่ออินเทอร์เน็ตก่อนโพสต์ผลงาน";
    return;
  }
  const fields = {
    room: normalizeRoom($("classroom").value),
    number: $("studentNumber").valueAsNumber,
    title: $("title").value.trim(),
    caption: $("caption").value.trim()
  };
  if (!fields.room || fields.room.length > 30 || !fields.title || !selectedImage) {
    $("formError").textContent = "กรุณาเลือกรูปและกรอกห้องเรียนกับชื่อผลงานให้ครบ";
    return;
  }
  const form = $("postForm").querySelector("fieldset");
  pending = form.disabled = $("createPost").disabled = true;
  connectionStatus();
  $("publish").textContent = "กำลังโพสต์…";
  $("formError").textContent = "";
  try {
    await store.publish(fields, selectedImage);
    $("composer").close();
    if ($("room").value && $("room").value !== fields.room) $("room").value = "";
    render();
    notify("แชร์ผลงานแล้ว");
  } catch {
    const message = "ยังโพสต์ไม่ได้ ตรวจสอบการเชื่อมต่อและสิทธิ์ของบัญชี แล้วลองอีกครั้ง";
    if ($("composer").open) $("formError").textContent = message;
    else notify(message);
  } finally {
    pending = form.disabled = false;
    $("createPost").disabled = boardState !== "ready";
    connectionStatus();
    $("publish").textContent = "โพสต์ผลงาน";
  }
};

async function openPost(post) {
  viewing = post;
  $("viewTitle").textContent = post.title;
  $("viewAuthor").textContent = byline(post) + " · " + dateFormat.format(post.date);
  $("viewCaption").textContent = post.caption;
  $("remove").hidden = post.owner !== uid;
  $("fullPhoto").src = post.preview;
  $("fullPhoto").alt = post.title;
  $("fullPhoto").classList.remove("zoomed");
  $("zoom").setAttribute("aria-pressed", "false");
  $("photoStatus").textContent = "กำลังโหลดรูปใหญ่…";
  $("viewer").showModal();
  try {
    const url = await store.loadPhoto(post.id);
    if (viewing !== post) return;
    $("fullPhoto").src = url;
    $("photoStatus").textContent = "";
  } catch {
    if (viewing === post) $("photoStatus").textContent = "โหลดรูปใหญ่ไม่ได้ กำลังแสดงรูปย่อ";
  }
}
$("zoom").onclick = () => {
  const zoomed = $("fullPhoto").classList.toggle("zoomed");
  $("zoom").setAttribute("aria-pressed", String(zoomed));
};
$("viewer").onclose = () => { viewing = null; $("fullPhoto").removeAttribute("src"); };
$("remove").onclick = () => {
  $("deleteError").textContent = "";
  $("confirmDelete").showModal();
};
$("cancel").onclick = () => $("confirmDelete").close();
$("deletePost").onclick = async () => {
  if (viewing?.owner !== uid) return;
  if (!navigator.onLine) {
    $("deleteError").textContent = "เชื่อมต่ออินเทอร์เน็ตก่อนลบผลงาน";
    return;
  }
  $("deletePost").disabled = $("cancel").disabled = true;
  try {
    await store.removePost(viewing.id);
    $("confirmDelete").close();
    $("viewer").close();
    notify("ลบผลงานแล้ว");
  } catch {
    $("deleteError").textContent = "ลบผลงานไม่ได้ กรุณาลองอีกครั้ง";
  } finally {
    $("deletePost").disabled = $("cancel").disabled = false;
  }
};

function login(id, loadingProfile) {
  if (uid && uid !== id) {
    location.reload();
    return;
  }
  uid = id;
  profile = null;
  for (const dialog of document.querySelectorAll("dialog[open]")) dialog.close();
  loadingProfile.then(data => {
    if (uid !== id) return;
    profile = data;
    if ($("composer").open) fillProfile();
  });
}

try {
  store = await import("./gallery_store.js");
  store.connect(login, receive, failed);
} catch (error) {
  failed(error);
}
