import { auth, db, appId } from "./firebase_app.js";
import { 
    onAuthStateChanged, 
    signOut,
    updateProfile 
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { 
    doc, 
    getDoc,
    setDoc, 
    collection, 
    query, 
    getDocs 
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
import { quizDay, questionsForDay, QUESTIONS_PER_DAY as QUIZ_QUESTIONS_PER_DAY } from "./daily_quiz.js";

let currentUser = null; // Store current user object
let currentUserProfile = {}; // Store user profile data
let lessonsData = {}; // Global variable to hold lesson titles for score display

// NEW: Google Apps Script Web App URL
// URL ของ Web App ที่คุณคัดลอกมาจากการ Deploy Google Apps Script
const GOOGLE_APPS_SCRIPT_WEB_APP_URL = 
'https://script.google.com/macros/s/AKfycbymhqfn_R_bpWKRL2ClDKZofpLYJ77p-dBPYYFiwxKY5Ga9eMpkdqmOEQSOPEaT-PFV/exec'; 

// อัปเดตคำทักทาย + อักษรย่อบนรูปโปรไฟล์
function setUserIdentity(name) {
    const displayName = (name || 'ผู้ใช้').trim();
    const greeting = document.getElementById("userGreeting");
    if (greeting) {
        const student = document.createElement("span");
        student.textContent = displayName;
        greeting.replaceChildren("สวัสดี ", student);
    }
    const initial = Array.from(displayName)[0]?.toUpperCase() || '?';
    ['userAvatar', 'displayAvatar'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = initial;
    });
}

// Function to show custom message box
function showMessageBox(title, message, callback = null) {
    const messageBox = document.getElementById("messageBox");
    
    if (messageBox) {
        document.getElementById("messageBoxTitle").textContent = title;
        document.getElementById("messageBoxBody").textContent = message;
        messageBox.style.display = "flex";
        document.getElementById("messageBoxCloseBtn").onclick = () => {
            messageBox.style.display = "none";
            console.log("กล่องข้อความถูกปิด กำลังดำเนินการ callback หากมีอยู่");
            
            if (callback && typeof callback === 'function') {
                callback(); // Execute callback after message box is hidden
            }
        };
    } else {
        console.error("ไม่พบองค์ประกอบกล่องข้อความ! ใช้การบันทึกลงคอนโซลแทน");
        console.log(`${title}: ${message}`);
        
        if (callback && typeof callback === 'function') {
            callback();
        }
    }
}

// Get DOM elements for profile modal
const profileModal = document.getElementById("profileModal");
const editProfileBtn = document.getElementById("editProfileBtn");
const closeProfileModalBtn = document.getElementById("closeProfileModalBtn");

// New profile input fields
const profileFullNameInput = document.getElementById("profileFullNameInput");
const profileClassInput = document.getElementById("profileClassInput");
const profileNumberInput = document.getElementById("profileNumberInput"); // For "เลขที่"

const profileStudentIdInput = document.getElementById("profileStudentIdInput");


const saveProfileBtn = document.getElementById("saveProfileBtn");


// Function to open profile modal (for editing)
function openProfileModal() {
    
    if (profileModal && profileFullNameInput && profileClassInput && 
    profileNumberInput && profileStudentIdInput && currentUser) {
        // Pre-fill with current data from Firestore profile if available
        const userDocRef = doc(db, 
    `artifacts/${appId}/users/${currentUser.uid}/profiles`, "userProfile");
        getDoc(userDocRef).then(docSnap => {
            
            if (docSnap.exists()) {
                const userData = docSnap.data();
                profileFullNameInput.value = userData.fullName || "";
                profileClassInput.value = userData.class || "";
                profileNumberInput.value = userData.number !== undefined && 
    userData.number !== null ? userData.number : "";
                // Do not convert studentId to number here, display as stored
                profileStudentIdInput.value = userData.studentId !== undefined && 
    userData.studentId !== null ? userData.studentId : ""; 
            } else {
                // Fallback to displayName if no full profile exists
                profileFullNameInput.value = currentUser.displayName || "";
                profileClassInput.value = "";
                profileNumberInput.value = ""; // Initialize empty
                profileStudentIdInput.value = ""; // Initialize empty
            }
            profileModal.style.display = "flex";
            console.log("Modal โปรไฟล์ถูกเปิดแล้ว ข้อมูลปัจจุบันถูกกรอกล่วงหน้า");
        }).catch(error => {
            console.error("ข้อผิดพลาดในการดึงข้อมูลโปรไฟล์เพื่อกรอกล่วงหน้า:", error);
            // Fallback to displayName if there's an error fetching
            profileFullNameInput.value = currentUser.displayName || "";
            profileClassInput.value = "";
            profileNumberInput.value = ""; // Initialize empty on error
            profileStudentIdInput.value = ""; // Initialize empty on error
            profileModal.style.display = "flex";
        });
    } else {
        console.error("ไม่สามารถเปิด Modal โปรไฟล์ได้ ไม่พบองค์ประกอบหรือผู้ใช้ปัจจุบัน");
    }
}

// Function to close profile modal (for editing)
function closeProfileModal() {
    
    if (profileModal) {
        profileModal.style.setProperty('display', 'none', 'important'); 
        console.log("Modal โปรไฟล์ถูกปิดแล้ว สไตล์การแสดงผลปัจจุบัน:", 
    profileModal.style.display);
    } else {
        console.error("ไม่พบองค์ประกอบ Modal โปรไฟล์สำหรับปิด");
    }
}


// --- New: Display Profile Modal Logic ---
const viewProfileBtn = document.getElementById('viewProfileBtn');
const displayProfileModal = document.getElementById('displayProfileModal');
const closeDisplayProfileModalBtn = document.getElementById('closeDisplayProfileModalBtn');

const displayFullName = document.getElementById('displayFullName');
const displayClass = document.getElementById('displayClass');
const displayNumber = document.getElementById('displayNumber');
const displayStudentId = document.getElementById('displayStudentId');
const lessonScoresDisplay = document.getElementById('lessonScoresDisplay');
const noScoresMessage = document.getElementById('noScoresMessage');
const displayCoinAmount = document.getElementById('displayCoinAmount');

// Function to open display profile modal
async function openDisplayProfileModal() {
    
    if (!currentUser) {
        showMessageBox("เข้าสู่ระบบ", "กรุณาเข้าสู่ระบบก่อนดูโปรไฟล์");
        return;
    }

    if (displayProfileModal) {
        // Clear previous content
        lessonScoresDisplay.innerHTML = '';
        noScoresMessage.classList.add('hidden'); // Hide default message
        noScoresMessage.textContent = "ยังไม่มีคะแนนบทเรียน";

        // Display user profile data
        
        displayFullName.textContent = currentUserProfile.fullName || currentUser.displayName || currentUser.email || '-';
        displayClass.textContent = currentUserProfile.class || '-';
        displayNumber.textContent = currentUserProfile.number !== undefined && currentUserProfile.number !== null ? currentUserProfile.number : '-';
        // Display studentId as a string
        displayStudentId.textContent = currentUserProfile.studentId !== undefined && currentUserProfile.studentId !== null ? currentUserProfile.studentId : '-';
        displayCoinAmount.textContent = currentUserProfile.coins || 0;
        // Fetch and display lesson scores
        try {
            const scoresCollectionRef = collection(db, `artifacts/${appId}/users/${currentUser.uid}/lesson_scores`);
            const q = query(scoresCollectionRef); // No orderBy to avoid index issues
            const querySnapshot = await getDocs(q);

            if (querySnapshot.empty) {
                noScoresMessage.classList.remove('hidden');
            } else {
                querySnapshot.forEach(docSnap => {
                    const lessonScore = docSnap.data();
                    const lessonId = docSnap.id;
                    const lessonTitle = lessonsData[lessonId] ? lessonsData[lessonId].title : lessonId; // Get title from lessonsData

                    const scoreItem = document.createElement('div');
                    scoreItem.classList.add('lesson-score-item');
                    scoreItem.innerHTML = `
                        <div class="score-title">${lessonTitle}</div>
                        <div class="score-row">
                            <span class="score-pill">ก่อนเรียน: <span class="score-value">${lessonScore.preScore !== undefined ? lessonScore.preScore : '—'}</span></span>
                            <span class="score-pill">หลังเรียน: <span class="score-value">${lessonScore.postScore !== undefined ? lessonScore.postScore : '—'}</span></span>
                        </div>
                    `;
                    lessonScoresDisplay.appendChild(scoreItem);
                });
            }
        } catch (error) {
            console.error("Error fetching lesson scores:", error);
            showMessageBox("ข้อผิดพลาด", "ไม่สามารถดึงคะแนนบทเรียนได้: " + error.message);
            noScoresMessage.classList.remove('hidden'); // Show message if error occurs
            noScoresMessage.textContent = "เกิดข้อผิดพลาดในการโหลดคะแนน";
        }

        displayProfileModal.style.display = 'flex';
        console.log("Display Profile Modal opened.");
    } else {
        console.error("Display Profile Modal element not found.");
    }
}

// Function to close display profile modal
function closeDisplayProfileModal() {
    if (displayProfileModal) {
        displayProfileModal.style.display = 'none';
        console.log("Display Profile Modal closed.");
    }
}

// Event listener for "View Profile" button
if (viewProfileBtn) {
    viewProfileBtn.addEventListener('click', openDisplayProfileModal);
} else {
    console.error("View Profile button (id='viewProfileBtn') not found.");
}

// Event listener for "Close" button in display profile modal
if (closeDisplayProfileModalBtn) {
    closeDisplayProfileModalBtn.addEventListener('click', closeDisplayProfileModal);
} else {
    console.error("Close Display Profile Modal button (id='closeDisplayProfileModalBtn') not found.");
}
// --- End: Display Profile Modal Logic ---


// Handle authentication state changes
onAuthStateChanged(auth, async (user) => {
    const userGreeting = document.getElementById("userGreeting");
    
    if (userGreeting) {
        
        if (user) {
            currentUser = user; // Set global currentUser
            console.log("onAuthStateChanged: ผู้ใช้เข้าสู่ระบบด้วย UID:", user.uid);
            
            // Fetch current user profile
            const userDocRef = doc(db, 
    `artifacts/${appId}/users/${user.uid}/profiles`, "userProfile");
            try {
                const userDocSnap = await getDoc(userDocRef);
                
                if (userDocSnap.exists()) {
                    currentUserProfile = userDocSnap.data(); // Set global currentUserProfile
                    setUserIdentity(currentUserProfile.fullName || user.displayName || user.email);
                } else {
                    setUserIdentity(user.displayName || user.email || 'ผู้ใช้');

                    currentUserProfile = { // Initialize global profile for new user
                        uid: user.uid,
                        email: user.email,
                        displayName: user.displayName || user.email,
                        fullName: user.displayName || "",
                        class: "",
                        number: null, // Initialize number as null
                        studentId: "", // Initialize studentId as empty string
                        createdAt: new Date().toISOString()
                    };
                    await setDoc(userDocRef, currentUserProfile, { merge: true });
                    console.log("โปรไฟล์ผู้ใช้ใหม่ถูกสร้างขึ้นใน Firestore เนื่องจากไม่มีอยู่");
                }
            } catch (firestoreError) {
                console.error("ข้อผิดพลาดในการดึงหรือสร้างโปรไฟล์ผู้ใช้จาก Firestore:", 
    firestoreError.message);
                setUserIdentity(user.displayName || user.email || 'ผู้ใช้');
                currentUserProfile = { // Fallback if Firestore access fails
                    fullName: user.displayName || '',
                    class: '',
                    studentId: '' // Fallback for studentId as empty string
                };
            }
            // Fetch lesson titles (assuming lessonsData is similar to lesson_detail.js structure)
            // This is a placeholder, you might want to load this from a global config or dedicated collection
            // For now, I'll define a sample structure here for home.js context.
            lessonsData = {
                "taxonomy": { title: "อนุกรมวิธาน" },
                "endocrine-system": { title: "ระบบต่อมไร้ท่อ" },
                "genetics": { title: "พันธุศาสตร์" },
                "ecology": { title: "นิเวศวิทยา" },
                "cell-biology": { title: "ชีววิทยาของเซลล์" },
                "human-anatomy": { title: "กายวิภาคศาสตร์มนุษย์" }
                // Add more lesson IDs and titles as needed
            };

            // โหลดเหรียญจาก Firestore และแสดงความคืบหน้าบนการ์ดบทเรียน
            updateCoinDisplayUI();
            loadLessonProgress();

        } else {
            console.log("ผู้ใช้ออกจากระบบแล้ว กำลังเปลี่ยนเส้นทางไปยัง index.html...");
            window.location.href = "index.html"; 
        }
    } else {
        console.error("ไม่พบองค์ประกอบทักทายผู้ใช้ (id='userGreeting')");
    }
});


// ฟังก์ชันออกจากระบบ
const logoutBtn = document.getElementById("logoutBtn");
if (logoutBtn) {
    logoutBtn.addEventListener("click", async () => {
        try {
            console.log("กำลังพยายามออกจากระบบ...");
            await signOut(auth);
            showMessageBox("ออกจากระบบ", "คุณได้ออกจากระบบเรียบร้อยแล้ว");
        } catch (error) {
            console.error("ข้อผิดพลาดในการออกจากระบบ:", error);
            showMessageBox("ข้อผิดพลาด", "ไม่สามารถออกจากระบบได้: " + error.message);
        }
    });
} else {
    console.error("ไม่พบปุ่มออกจากระบบ (id='logoutBtn')");
}

// Event listener สำหรับปุ่มแก้ไขโปรไฟล์
if (editProfileBtn) {
    editProfileBtn.addEventListener("click", openProfileModal);
} else {
    console.error("ไม่พบปุ่มแก้ไขโปรไฟล์ (id='editProfileBtn')");
}

// Event listener สำหรับปุ่มปิด Modal โปรไฟล์
if (closeProfileModalBtn) {
    closeProfileModalBtn.addEventListener("click", closeProfileModal);
} else {
    console.error("ไม่พบปุ่มปิด Modal โปรไฟล์ (id='closeProfileModalBtn')");
}

// Event listener สำหรับปุ่มบันทึกโปรไฟล์
if (saveProfileBtn) {
    saveProfileBtn.addEventListener("click", async (event) => { 
        event.stopPropagation(); 
        console.log("ปุ่มบันทึกโปรไฟล์ถูกคลิกแล้ว");
        const newFullName = profileFullNameInput.value.trim();
        const newClass = profileClassInput.value.trim();
        const newNumber = profileNumberInput.value.trim(); // Get as string first
        // Get student ID as string
        const newStudentId = profileStudentIdInput.value.trim(); 

        if (!newFullName) {
            showMessageBox("ข้อมูลไม่ถูกต้อง", "กรุณากรอกชื่อ-นามสกุล");
            console.warn("ช่องชื่อ-นามสกุลว่างเปล่า");
            return;
        }
        if (newNumber === "" || isNaN(parseInt(newNumber))) { 
            showMessageBox("ข้อมูลไม่ถูกต้อง", "กรุณากรอกเลขที่เป็นตัวเลขที่ถูกต้อง");
            console.warn("เลขที่ว่างเปล่าหรือไม่ใช่ตัวเลขที่ถูกต้อง");
            return;
        }
        // Validate student ID as a string. Check if it's empty.
        // You might want more complex validation here (e.g., regex for specific formats)
        if (newStudentId === "") { 
            showMessageBox("ข้อมูลไม่ถูกต้อง", "กรุณากรอกเลขประจำตัว");
            console.warn("เลขประจำตัวว่างเปล่า");
            return;
        }


        if (currentUser) {
            console.log("ตรวจพบผู้ใช้ปัจจุบัน กำลังพยายามอัปเดตโปรไฟล์...");
            const originalSaveText = saveProfileBtn.textContent;
            saveProfileBtn.disabled = true;
            saveProfileBtn.textContent = "กำลังบันทึก...";
            try {
                // 1. Update display name in Firebase Authentication (optional, but good for consistency)
                await updateProfile(currentUser, { displayName: newFullName });
                console.log("โปรไฟล์ Firebase Auth ถูกอัปเดตด้วยชื่อ-นามสกุลใหม่:", newFullName);

                // 2. Update user profile in Firestore
                const userDocRef = doc(db, `artifacts/${appId}/users/${currentUser.uid}/profiles`, "userProfile");
                const profileData = { 
                    fullName: newFullName,
                    class: newClass,
                    number: parseInt(newNumber), // Keep as number
                    studentId: newStudentId, // Save as string
                    lastUpdated: new Date().toISOString()
                };
                await setDoc(userDocRef, profileData, { merge: true }); 
                console.log("โปรไฟล์ผู้ใช้ Firestore ถูกอัปเดต/สร้างด้วยข้อมูลใหม่");

                // 3. NEW: Send profile data to Google Apps Script (Single Sheet)
                if (GOOGLE_APPS_SCRIPT_WEB_APP_URL) {
    try {
    const formData = new FormData();
    formData.append('studentId', profileData.studentId);
    formData.append('fullName', profileData.fullName);
    formData.append('class', profileData.class);
    formData.append('number', profileData.number);

    // NEW: ดึงคะแนนจาก Firestore แล้วเพิ่มลงใน formData
    const scoresCollectionRef = collection(db, `artifacts/${appId}/users/${currentUser.uid}/lesson_scores`);
    const querySnapshot = await getDocs(scoresCollectionRef);

    querySnapshot.forEach(docSnap => {
        const lessonId = docSnap.id;
        const lessonScore = docSnap.data();
        
        formData.append(`${lessonId}_pre`, lessonScore.preScore ?? '');
        formData.append(`${lessonId}_post`, lessonScore.postScore ?? '');
    });

    console.log("กำลังส่งข้อมูลโปรไฟล์และคะแนนไปยัง Google Apps Script:", profileData);

    const response = await fetch(GOOGLE_APPS_SCRIPT_WEB_APP_URL, {
        method: 'POST',
        body: formData
    });

    const resultText = await response.text();
    console.log("ผลลัพธ์จาก Google Apps Script:", resultText);

} catch (appsScriptError) {
    console.error("ข้อผิดพลาดในการเชื่อมต่อ Google Apps Script สำหรับโปรไฟล์:", appsScriptError);
}
} else {
    console.warn("ไม่ได้ตั้งค่า GOOGLE_APPS_SCRIPT_WEB_APP_URL หรือยังเป็นค่าเริ่มต้น ไม่สามารถส่งข้อมูลโปรไฟล์ไป Google Sheet ได้");
}

                // Update the greeting on the page immediately
                currentUserProfile = { ...currentUserProfile, ...profileData };
                setUserIdentity(newFullName);
                console.log("คำทักทายผู้ใช้บนหน้าถูกอัปเดตแล้ว");

                closeProfileModal(); 
                showMessageBox("บันทึกสำเร็จ", "ข้อมูลโปรไฟล์ของคุณถูกบันทึกเรียบร้อยแล้ว!");
                
            } catch (error) {
                console.error("ข้อผิดพลาดในการอัปเดตโปรไฟล์ใน Firebase Auth หรือ Firestore:", error.message); 
                // ไม่ปิดหน้าต่างแก้ไข เพื่อไม่ให้ข้อมูลที่กรอกไว้หาย
                showMessageBox("ข้อผิดพลาด", "ไม่สามารถบันทึกข้อมูลโปรไฟล์ได้: " + error.message);
            } finally {
                saveProfileBtn.disabled = false;
                saveProfileBtn.textContent = originalSaveText;
            }
        } else {
            showMessageBox("ข้อผิดพลาด", "ไม่พบผู้ใช้งาน กรุณาเข้าสู่ระบบอีกครั้ง");
            console.error("ไม่พบผู้ใช้ปัจจุบันขณะพยายามบันทึกโปรไฟล์");
            closeProfileModal(); 
        }
    });
} else {
    console.error("ไม่พบปุ่มบันทึกโปรไฟล์ (id='saveProfileBtn')");
}


// ตัวจัดการการคลิกการ์ดบทเรียน — เฉพาะการ์ดที่เปิดแล้ว (มี data-lesson)
document.querySelectorAll(".lesson-card[data-lesson]").forEach(card => {
    const go = () => {
        const lessonId = card.dataset.lesson;
        window.location.href = `lesson_detail.html?id=${lessonId}`;
    };
    card.addEventListener("click", go);
    card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); }
    });
});

// แสดงคะแนนก่อน/หลังเรียนบนการ์ดบทเรียน
async function loadLessonProgress() {
    if (!currentUser) return;
    try {
        const snap = await getDocs(collection(db, `artifacts/${appId}/users/${currentUser.uid}/lesson_scores`));
        snap.forEach(docSnap => {
            const target = document.querySelector(`.lesson-progress[data-progress-for="${docSnap.id}"]`);
            if (!target) return;
            const s = docSnap.data();
            const chips = [];
            if (s.preScore !== undefined) chips.push(`<span>ก่อนเรียน ${s.preScore}</span>`);
            if (s.postScore !== undefined) chips.push(`<span>หลังเรียน ${s.postScore}</span>`);
            target.innerHTML = chips.join('');
            const cta = target.parentElement.querySelector('.lesson-cta');
            if (cta && s.userPreTestAnswers) cta.firstChild.textContent = s.userPostTestAnswers ? 'ทบทวนบทเรียน ' : 'เรียนต่อ ';
        });
    } catch (err) {
        console.warn("โหลดความคืบหน้าบทเรียนไม่สำเร็จ:", err);
    }
}

// === เมนูโปรไฟล์ (dropdown) ===
const profileMenuBtn = document.getElementById("profileMenuBtn");
const profileMenuPanel = document.getElementById("profileMenuPanel");

function setProfileMenu(open) {
    if (!profileMenuBtn || !profileMenuPanel) return;
    profileMenuPanel.classList.toggle("hidden", !open);
    profileMenuBtn.setAttribute("aria-expanded", String(open));
}
profileMenuBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    setProfileMenu(profileMenuPanel.classList.contains("hidden"));
});
// ปิดเมนูเมื่อเลือกรายการ หรือคลิกที่อื่น
profileMenuPanel?.addEventListener("click", () => setProfileMenu(false));
document.addEventListener("click", (e) => {
    if (!e.target.closest("#profileMenu")) setProfileMenu(false);
});

// === ปิด modal ด้วยการคลิกพื้นหลัง / ปุ่ม × / ปุ่ม Esc ===
document.querySelector("[data-close-display-profile]")?.addEventListener("click", closeDisplayProfileModal);
profileModal?.addEventListener("click", (e) => { if (e.target === profileModal) closeProfileModal(); });
displayProfileModal?.addEventListener("click", (e) => { if (e.target === displayProfileModal) closeDisplayProfileModal(); });
document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    setProfileMenu(false);
    const messageBox = document.getElementById("messageBox");
    if (messageBox && messageBox.style.display === "flex") {
        document.getElementById("messageBoxCloseBtn")?.click();
        return;
    }
    if (profileModal && profileModal.style.display === "flex") closeProfileModal();
    if (displayProfileModal && displayProfileModal.style.display === "flex") closeDisplayProfileModal();
});

// === ระบบเหรียญ ===
const COIN_KEY = 'userCoinBalance';

// แสดงจำนวนเหรียญ (ดึงจาก Firestore ถ้าเข้าสู่ระบบแล้ว)
function updateCoinDisplayUI() {
  const coinDisplaySpan = document.getElementById('coinBalanceDisplay');
  if (!coinDisplaySpan) return;

  if (currentUser) {
    const userDocRef = doc(db, `artifacts/${appId}/users/${currentUser.uid}/profiles`, "userProfile");
    getDoc(userDocRef).then(docSnap => {
      const firestoreCoin = docSnap.data()?.coins || 0;
      coinDisplaySpan.textContent = firestoreCoin;
      currentUserProfile.coins = firestoreCoin;
    }).catch(err => {
      console.warn("ไม่สามารถโหลดเหรียญจาก Firestore ได้:", err);
      coinDisplaySpan.textContent = Number(localStorage.getItem(COIN_KEY) || 0);
    });
  } else {
    coinDisplaySpan.textContent = Number(localStorage.getItem(COIN_KEY) || 0);
  }
}

// === ควิซประจำวัน ===
const dailyQuizBtn = document.getElementById("dailyQuizBtn");
const quizButtonLabel = dailyQuizBtn.innerHTML;
const QUIZ_COIN_PER_CORRECT = 2;
const completed = day => JSON.parse(localStorage.getItem("quizStatus") || "{}")[day]?.completed;
function refreshQuizButton() {
  dailyQuizBtn.innerHTML = completed(quizDay()) ? 'วันนี้ทำแล้ว ✓' : quizButtonLabel;
}
refreshQuizButton();
window.addEventListener('storage', e => { if (e.key === 'quizStatus') refreshQuizButton(); });
document.addEventListener('visibilitychange', refreshQuizButton);
setInterval(refreshQuizButton, 60000);

dailyQuizBtn.addEventListener('click', () => {
  const day = quizDay();
  if (completed(day)) {
    showMessageBox("ทำควิซแล้ว", "วันนี้ทำควิซแล้ว กลับมาลองใหม่พรุ่งนี้นะ!");
    return;
  }
  renderQuizPopup(questionsForDay(day), day);
});

function createQuizOverlay(innerHtml, maxWidth) {
  const overlay = document.createElement('dialog');
  overlay.className = 'daily-quiz';
  overlay.setAttribute('aria-label', 'ควิซประจำวัน');
  overlay.addEventListener('close', () => overlay.remove());
  if (maxWidth) overlay.style.width = maxWidth + 'px';
  overlay.innerHTML = maxWidth ? `<div class="eb-modal">${innerHtml}</div>` : innerHtml;
  document.body.appendChild(overlay);
  overlay.showModal();
  return overlay;
}

function renderQuizPopup(questions, day) {
  let index = 0;
  const answers = [];
  const modal = createQuizOverlay(`
    <div class="quiz-panel">
      <header class="quiz-banner">
        <img src="assets/quiz-owl.webp" width="84" height="84" alt="">
        <div>
          <h2>ควิซประจำวัน</h2>
          <p>ตอบถูกข้อละ <strong>+${QUIZ_COIN_PER_CORRECT} เหรียญ</strong></p>
        </div>
        <button type="button" data-quiz-close aria-label="ปิดควิซ">×</button>
      </header>
      <div class="quiz-track">
        <strong id="quizStep" aria-live="polite"></strong>
        <div class="quiz-progress" aria-hidden="true">${questions.map(() => '<span></span>').join('')}</div>
      </div>
      <div id="quizContent" class="eb-scroll" role="radiogroup" aria-labelledby="quizQuestion"></div>
      <footer class="quiz-actions">
        <button type="button" id="prevQuizBtn">ย้อนกลับ</button>
        <button type="button" id="nextQuizBtn" class="eb-btn eb-btn-primary">
          <span></span><svg class="eb-icon" aria-hidden="true"><use href="assets/icons.svg#arrow"/></svg>
        </button>
      </footer>
    </div>
  `);
  const content = modal.querySelector('#quizContent');
  const next = modal.querySelector('#nextQuizBtn');
  const prev = modal.querySelector('#prevQuizBtn');
  function showQuestion() {
    const q = questions[index];
    modal.querySelector('#quizStep').textContent = `ข้อ ${index + 1} จาก ${questions.length}`;
    modal.querySelectorAll('.quiz-progress span').forEach((bar, i) => {
      bar.classList.toggle('is-done', i <= index);
    });
    prev.disabled = index === 0;
    next.disabled = answers[index] === undefined;
    next.querySelector('span').textContent = index === questions.length - 1 ? 'ส่งคำตอบ' : 'ข้อถัดไป';
    content.innerHTML = '<h3 id="quizQuestion" tabindex="-1"></h3>';
    const heading = content.querySelector('h3');
    heading.textContent = q.question;
    q.choices.forEach((choice, i) => {
      const label = document.createElement('label');
      label.className = 'quiz-choice';
      label.innerHTML = `<input type="radio" name="quizChoice" value="${i}">
        <b aria-hidden="true">${'กขคงจ'[i]}</b><span></span>`;
      label.querySelector('span').textContent = choice;
      label.querySelector('input').checked = answers[index] === i;
      content.append(label);
    });
    content.scrollTop = 0;
    heading.focus({ preventScroll: true });
  }
  content.onchange = e => {
    answers[index] = Number(e.target.value);
    next.disabled = false;
  };
  prev.onclick = () => { index--; showQuestion(); };
  next.onclick = () => {
    if (day !== quizDay() || completed(day)) {
      modal.close();
      refreshQuizButton();
      showMessageBox("ควิซประจำวัน", day !== quizDay()
        ? "เริ่มวันใหม่แล้ว เปิดควิซอีกครั้งเพื่อทำชุดของวันนี้"
        : "ส่งคำตอบของวันนี้ไปแล้ว กลับมาใหม่พรุ่งนี้นะ");
      return;
    }
    if (++index < questions.length) return showQuestion();
    modal.close();
    const correct = questions.filter((q, i) => answers[i] === q.answer).length;
    updateCoinAndRecordQuiz(day, correct * QUIZ_COIN_PER_CORRECT);
  };
  modal.querySelector('[data-quiz-close]').onclick = () => modal.close();
  modal.onclick = e => { if (e.target === modal) modal.close(); };
  showQuestion();
}

function updateCoinAndRecordQuiz(dateKey, coinsEarned) {
  const quizStatus = JSON.parse(localStorage.getItem("quizStatus")) || {};
  quizStatus[dateKey] = { completed: true, coinsEarned };
  localStorage.setItem("quizStatus", JSON.stringify(quizStatus));

  dailyQuizBtn.textContent = "วันนี้ทำแล้ว ✓";
  const correctCount = coinsEarned / QUIZ_COIN_PER_CORRECT;
  const resultModal = createQuizOverlay(`
    <div class="text-center">
      <div class="eb-modal-icon" style="background:#fef9c3">${correctCount === QUIZ_QUESTIONS_PER_DAY ? '🏆' : '🪙'}</div>
      <h2 class="eb-modal-title mb-2">สรุปผลควิซ</h2>
      <p class="text-slate-600">คุณตอบถูก <strong>${correctCount}</strong> จาก ${QUIZ_QUESTIONS_PER_DAY} ข้อ</p>
      <p class="text-2xl font-bold text-amber-600 my-4">+${coinsEarned} เหรียญ 🪙</p>
      <button id="closeResultModalBtn" class="eb-btn eb-btn-primary eb-btn-block">เยี่ยมเลย!</button>
    </div>
  `, 380);

  const closeResult = () => resultModal.close();
  resultModal.querySelector('#closeResultModalBtn').addEventListener('click', closeResult);
  resultModal.addEventListener('click', (e) => { if (e.target === resultModal) closeResult(); });

  // อัปเดต localStorage
  let localCoin = Number(localStorage.getItem(COIN_KEY) || 0);
  localCoin += coinsEarned;
  localStorage.setItem(COIN_KEY, localCoin);

  // อัปเดต Firestore (เพื่อให้ข้อมูลตรงกับโปรไฟล์)
  if (currentUser) {
    const userDocRef = doc(db, `artifacts/${appId}/users/${currentUser.uid}/profiles`, "userProfile");
    getDoc(userDocRef).then(docSnap => {
      const firestoreCoin = docSnap.data()?.coins || 0;
      return setDoc(userDocRef, { coins: firestoreCoin + coinsEarned }, { merge: true });
    }).then(() => {
      updateCoinDisplayUI();
    }).catch(err => {
      console.error("ไม่สามารถอัปเดตเหรียญใน Firestore:", err);
    });
  } else {
    updateCoinDisplayUI();
  }
}
