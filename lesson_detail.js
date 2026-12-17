import { renderMaterials } from "./slides.js";
import { course } from "./lesson_content.js";
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
import { 
    getAuth, 
    onAuthStateChanged 
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";
import { 
    getFirestore, 
    doc, 
    getDoc, 
    setDoc, 
    updateDoc 
} from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";


// Global variables provided by the Canvas environment
const appId = typeof __app_id !== 'undefined' ? __app_id : 'default-app-id';
const firebaseConfig = typeof __firebase_config !== 'undefined' ? JSON.parse(__firebase_config) : {};

// TEMPORARY FIX: Hardcoded Firebase Config.
const tempFirebaseConfig = {
    apiKey: "AIzaSyAkC9lIUXO4LOgpANFcwQ9Mq1-VoM7LM-4",
    authDomain: "edubio-93bd2.firebaseapp.com",
    projectId: "edubio-93bd2",
    storageBucket: "edubio-93bd2.firebasestorage.app",
    messagingSenderId: "852534968721",
    appId: "1:852534968721:web:d785665b7f144244b4da30",
    measurementId: "G-KHFZKE5X78"
};
const finalFirebaseConfig = (Object.keys(firebaseConfig).length === 0 || !firebaseConfig.projectId) ? tempFirebaseConfig : firebaseConfig;

// Initialize Firebase
const app = initializeApp(finalFirebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

let currentUserId = null;
let currentLessonId = null;
// ทำให้ currentLessonData เป็น global เพื่อให้เข้าถึงได้จาก script ด้านนอก (สำหรับ chat_module)
window.currentLessonData = null; 
let preTestScore = 0;
let postTestScore = 0;
let userPreTestAnswers = {}; 
let userPostTestAnswers = {}; // Added to store post-test answers
let currentUserProfile = {}; // Store user profile data for sending to Sheets

// ** NEW: Google Apps Script Web App URL **
// <<--- เปลี่ยน URL นี้ด้วย Web App URL ที่คุณคัดลอกมาจากการ Deploy Google Apps Script
const GOOGLE_APPS_SCRIPT_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbymhqfn_R_bpWKRL2ClDKZofpLYJ77p-dBPYYFiwxKY5Ga9eMpkdqmOEQSOPEaT-PFV/exec'; 

window.lessonsData = {
    "taxonomy": {
        ...course["taxonomy"],
        preTest: [
            { id: "pre_q1", question: "ข้อใดกล่าวถึงความหมายของ Taxonomy ได้ถูกต้อง", options: ["การสังเคราะห์อาหารของสิ่งมีชีวิต", "การจัดจำแนกและตั้งชื่อสิ่งมีชีวิต", "การศึกษาการถ่ายทอดทางพันธุกรรม", "การสร้างอาหารของพืช"], answer: "การจัดจำแนกและตั้งชื่อสิ่งมีชีวิต", explanation: "Taxonomy (อนุกรมวิธาน) คือ สาขาวิชาที่ศึกษาเกี่ยวกับการจัดหมวดหมู่ การจำแนก และการตั้งชื่อสิ่งมีชีวิต เพื่อให้เป็นระบบและเข้าใจง่าย" },
            { id: "pre_q2", question: "ผู้ที่ได้รับการยกย่องว่าเป็นบิดาแห่ง Taxonomy คือใคร", options: ["ดาร์วิน", "เมนเดล", "ลินเนียส", "วัตสัน"], answer: "ลินเนียส", explanation: "คาร์ล ลินเนียส (Carolus Linnaeus) เป็นนักพฤกษศาสตร์ชาวสวีเดน ผู้คิดค้นระบบการตั้งชื่อวิทยาศาสตร์แบบทวินามและได้รับการยกย่องเป็นบิดาแห่งอนุกรมวิธาน" },
            { id: "pre_q3", question: "ระบบการตั้งชื่อสิ่งมีชีวิตแบบทวินามใช้ภาษาใด", options: ["อังกฤษ", "ละติน", "เยอรมัน", "ฝรั่งเศส"], answer: "ละติน", explanation: "การใช้ภาษาละตินในการตั้งชื่อวิทยาศาสตร์ทำให้ชื่อเป็นสากลและไม่เปลี่ยนแปลงไปตามภาษาท้องถิ่นต่างๆ ทั่วโลก" },
            { id: "pre_q4", question: "ชื่อวิทยาศาสตร์ Homo sapiens คำว่า 'Homo' คืออะไร", options: ["อาณาจักร", "วงศ์", "สกุล", "ชนิด"], answer: "สกุล", explanation: "ในระบบการตั้งชื่อแบบทวินาม คำแรกคือชื่อสกุล (Genus) ซึ่งขึ้นต้นด้วยตัวพิมพ์ใหญ่ ส่วนคำที่สองคือชื่อชนิด (Specific Epithet)" },
            { id: "pre_q5", question: "สิ่งมีชีวิตในอาณาจักร Monera มีลักษณะอย่างไร", options: ["เซลล์เดียว ไม่มีเยื่อหุ้มนิวเคลียส", "เซลล์เดียว มีนิวเคลียสแท้จริง", "หลายเซลล์ มีคลอโรพลาสต์", "หลายเซลล์ ไม่มีผนังเซลล์"], answer: "เซลล์เดียว ไม่มีเยื่อหุ้มนิวเคลียส", explanation: "อาณาจักร Monera (ปัจจุบันแบ่งเป็น Bacteria และ Archaea) ประกอบด้วยสิ่งมีชีวิตเซลล์เดียวที่เป็นโปรคาริโอต (Prokaryote) คือไม่มีเยื่อหุ้มล้อมรอบนิวเคลียสและออร์แกเนลล์ภายในเซลล์" },
            { id: "pre_q6", question: "เห็ด รา และยีสต์ จัดอยู่ในอาณาจักรใด", options: ["Plantae", "Animalia", "Fungi", "Protista"], answer: "Fungi", explanation: "เห็ด รา และยีสต์ จัดอยู่ในอาณาจักร Fungi (ฟังไจ) ซึ่งเป็นกลุ่มสิ่งมีชีวิตที่ไม่มีคลอโรพลาสต์และได้รับสารอาหารจากการย่อยสลายสิ่งมีชีวิตอื่น" },
            { id: "pre_q7", question: "ข้อใดไม่ใช่อาณาจักรในระบบ 5 อาณาจักรของสิ่งมีชีวิต", options: ["Monera", "Protista", "Fungi", "Virus"], answer: "Virus", explanation: "ระบบ 5 อาณาจักร (Five Kingdom Classification) โดย Whittaker ประกอบด้วย Monera, Protista, Fungi, Plantae และ Animalia ส่วนไวรัสไม่ถูกจัดว่าเป็นสิ่งมีชีวิตที่สมบูรณ์จึงไม่ได้อยู่ในระบบอาณาจักร" },
            { id: "pre_q8", question: "สิ่งมีชีวิตที่สามารถสังเคราะห์แสงได้คือกลุ่มใด", options: ["Animalia", "Plantae", "Fungi", "Monera"], answer: "Plantae", explanation: "อาณาจักร Plantae (พืช) ประกอบด้วยสิ่งมีชีวิตที่เป็นผู้ผลิต ซึ่งมีความสามารถในการสังเคราะห์แสงเพื่อสร้างอาหารเองได้" },
            { id: "pre_q9", question: "ข้อใดคือตัวอย่างสิ่งมีชีวิตในอาณาจักร Protista", options: ["อะมีบา", "เห็ด", "แบคทีเรีย", "มอส"], answer: "อะมีบา", explanation: "อาณาจักร Protista (โพรทิสต์) เป็นกลุ่มสิ่งมีชีวิตที่มีความหลากหลายสูง ส่วนใหญ่เป็นเซลล์เดียวและมีนิวเคลียสแท้จริง เช่น อะมีบา พารามีเซียม สาหร่ายบางชนิด" },
            { id: "pre_q10", question: "การจำแนกสิ่งมีชีวิตมีประโยชน์อย่างไร", options: ["เพื่อความสวยงาม", "เพื่อศึกษาความสัมพันธ์ของสิ่งมีชีวิต", "เพื่อสร้างสิ่งมีชีวิตใหม่", "เพื่อเปลี่ยนแปลงรูปร่างสิ่งมีชีวิต"], answer: "เพื่อศึกษาความสัมพันธ์ของสิ่งมีชีวิต", explanation: "การจำแนกสิ่งมีชีวิตช่วยให้นักวิทยาศาสตร์สามารถจัดระบบและทำความเข้าใจความสัมพันธ์ทางวิวัฒนาการและความหลากหลายของสิ่งมีชีวิตบนโลกได้อย่างเป็นระเบียบ" },
            { id: "pre_q11", question: "สัตว์จัดอยู่ในอาณาจักรใด", options: ["Plantae", "Fungi", "Animalia", "Protista"], answer: "Animalia", explanation: "อาณาจักร Animalia (สัตว์) ประกอบด้วยสิ่งมีชีวิตที่เคลื่อนที่ได้และได้รับอาหารจากการบริโภคสิ่งมีชีวิตอื่น" },
            { id: "pre_q12", question: "เซลล์ของแบคทีเรียมีลักษณะอย่างไร", options: ["ไม่มีนิวเคลียสแท้จริง", "มีนิวเคลียสแท้จริง", "ไม่มีผนังเซลล์", "เป็นเซลล์ของพืช"], answer: "ไม่มีนิวเคลียสแท้จริง", explanation: "แบคทีเรียเป็นสิ่งมีชีวิตในกลุ่มโปรคาริโอต ซึ่งเซลล์ของมันไม่มีเยื่อหุ้มนิวเคลียสล้อมรอบสารพันธุกรรม" },
            { id: "pre_q13", question: "ผนังเซลล์ของพืชประกอบด้วยสารใด", options: ["ไคติน", "ไกลโคเจน", "กลูโคส", "เซลลูโลส"], answer: "เซลลูโลส", explanation: "ผนังเซลล์ของพืชสร้างขึ้นจากสารประกอบเชิงซ้อนที่เรียกว่า เซลลูโลส ซึ่งให้ความแข็งแรงและรูปร่างแก่เซลล์พืช" },
            { id: "pre_q14", question: "สิ่งมีชีวิตในอาณาจักร Protista มีลักษณะอย่างไร", options: ["เซลล์เดียวหรือหลายเซลล์ง่ายๆ", "มีเฉพาะเซลล์เดียวเท่านั้น", "มีเฉพาะพืชน้ำ", "มีเฉพาะสัตว์เซลล์เดียว"], answer: "เซลล์เดียวหรือหลายเซลล์ง่ายๆ", explanation: "อาณาจักร Protista มีความหลากหลายสูงมาก ประกอบด้วยสิ่งมีชีวิตทั้งเซลล์เดียวและหลายเซลล์ที่มีโครงสร้างไม่ซับซับซ้อน" },
            { id: "pre_q15", question: "เห็ดจัดอยู่ในอาณาจักรใด", options: ["Plantae", "Protista", "Fungi", "Animalia"], answer: "Fungi", explanation: "เห็ดเป็นสิ่งมีชีวิตในอาณาจักร Fungi ซึ่งแตกต่างจากพืชตรงที่เห็ดไม่สามารถสังเคราะห์แสงได้" },
            { id: "pre_q16", question: "ไวรัสมีลักษณะเด่นข้อใด", options: ["เป็นสิ่งมีชีวิตแท้จริง", "ไม่มีสารพันธุกรรม", "ต้องอาศัยเซลล์สิ่งมีชีวิตอื่นในการเพิ่มจำนวน", "มีเซลล์ที่สมบูรณ์"], answer: "ต้องอาศัยเซลล์สิ่งมีชีวิตอื่นในการเพิ่มจำนวน", explanation: "ไวรัสเป็นปรสิตที่ต้องอาศัยเซลล์ของสิ่งมีชีวิตอื่นเพื่อทำการเพิ่มจำนวน (Replication) และไม่สามารถดำรงชีวิตอยู่ได้ด้วยตัวเองอย่างอิสระ" },
            { id: "pre_q17", question: "ระบบการตั้งชื่อแบบทวินามใช้กี่คำ", options: ["2 คำ", "3 คำ", "4 คำ", "1 คำ"], answer: "2 คำ", explanation: "ระบบทวินาม (Binomial Nomenclature) หมายถึงการใช้ชื่อสองคำเพื่อระบุชื่อวิทยาศาสตร์ของสิ่งมีชีวิต คือ ชื่อสกุล (Genus) และชื่อชนิด (Specific Epithet)" },
            { id: "pre_q18", question: "แบคทีเรียจัดเป็นสิ่งมีชีวิตกลุ่มใด", options: ["Eukaryote", "Protista", "Monera", "Animalia"], answer: "Monera", explanation: "แบคทีเรียเป็นสมาชิกหลักของอาณาจักร Monera ซึ่งเป็นกลุ่มของสิ่งมีชีวิตเซลล์เดียวแบบโปรคาริโอต" },
            { id: "pre_q19", question: "ข้อใดต่อไปนี้ไม่มีคลอโรพลาสต์", options: ["สาหร่ายสีเขียว", "เฟิร์น", "เห็ด", "มอส"], answer: "เห็ด", explanation: "คลอโรพลาสต์เป็นออร์แกเนลล์ที่พบในพืชและสาหร่าย ทำหน้าที่สังเคราะห์แสง แต่เห็ดอยู่ในอาณาจักร Fungi ซึ่งไม่มีคลอโรพลาสต์และไม่สามารถสังเคราะห์แสงได้" },
            { id: "pre_q20", question: "ดอกไม้จัดอยู่ในอาณาจักรใด", options: ["Plantae", "Protista", "Fungi", "Animalia"], answer: "Plantae", explanation: "ดอกไม้เป็นส่วนหนึ่งของพืช จัดอยู่ในอาณาจักร Plantae ซึ่งเป็นกลุ่มสิ่งมีชีวิตที่ส่วนใหญ่เป็นผู้ผลิตโดยการสังเคราะห์แสง" }
        ],
        postTest: [
    { id: "post_q1", question: "ข้อใดกล่าวถึงลักษณะของสิ่งมีชีวิตใน Phylum Cnidaria ได้ถูกต้อง", options: ["มีเปลือกแข็ง", "มีหนามที่ผิวหนัง", "มีเข็มพิษและช่องปากตรงกลางลำตัว", "มีแกนสันหลัง"], answer: "มีเข็มพิษและช่องปากตรงกลางลำตัว", explanation: "สัตว์ใน Phylum Cnidaria เช่น แมงกะพรุน ปะการัง มีลักษณะเด่นคือมีเข็มพิษ (Cnidocyte) และช่องปากตรงกลางลำตัว" },
    { id: "post_q2", question: "ข้อใดเป็นตัวอย่างของสัตว์ไม่มีกระดูกสันหลังทั้งหมด", options: ["แมลง กุ้ง ดาวทะเล", "ปลา แมลง กบ", "มนุษย์ ปู ไส้เดือน", "กบ นก ปู"], answer: "แมลง กุ้ง ดาวทะเล", explanation: "แมลง กุ้ง และดาวทะเล เป็นสัตว์ไม่มีกระดูกสันหลัง ส่วนที่เหลือมีโครงสร้างกระดูกสันหลัง" },
    { id: "post_q3", question: "สิ่งมีชีวิตใน Phylum Porifera มีลักษณะสำคัญข้อใด", options: ["ไม่มีรูพรุน", "มีระบบอวัยวะซับซ้อน", "มีรูพรุนและไม่มีเนื้อเยื่อแท้จริง", "มีขาเป็นข้อปล้อง"], answer: "มีรูพรุนและไม่มีเนื้อเยื่อแท้จริง", explanation: "Phylum Porifera หรือฟองน้ำ มีลักษณะเด่นคือมีรูพรุนทั่วลำตัว และยังไม่มีระบบอวัยวะหรือเนื้อเยื่อแท้จริง" },
    { id: "post_q4", question: "ข้อใดกล่าวถึงสิ่งมีชีวิตในอาณาจักร Protista ได้ถูกต้อง", options: ["มีแต่เซลล์เดียวเท่านั้น", "ส่วนใหญ่เป็นเซลล์เดียวหรือหลายเซลล์ง่ายๆ และมีนิวเคลียสแท้จริง", "ไม่มีนิวเคลียส", "สร้างอาหารเองเท่านั้น"], answer: "ส่วนใหญ่เป็นเซลล์เดียวหรือหลายเซลล์ง่ายๆ และมีนิวเคลียสแท้จริง", explanation: "สิ่งมีชีวิตในอาณาจักร Protista ส่วนใหญ่เป็นเซลล์เดียวหรือกลุ่มเซลล์ง่ายๆ ที่มีนิวเคลียสแท้จริง เช่น อะมีบา ยูกลีนา สาหร่ายบางชนิด" },
    { id: "post_q5", question: "ข้อใดคือลักษณะสำคัญของสิ่งมีชีวิตใน Phylum Arthropoda", options: ["มีแกนสันหลัง", "มีขาเป็นข้อปล้อง", "มีผิวหนังเรียบเนียน", "ไม่มีเปลือกแข็ง"], answer: "มีขาเป็นข้อปล้อง", explanation: "สิ่งมีชีวิตใน Phylum Arthropoda เช่น แมลง ปู กุ้ง ล้วนมีลำตัวแบ่งเป็นข้อปล้องและมีขาเป็นข้อปล้องเป็นลักษณะสำคัญ" },
    { id: "post_q6", question: "ข้อใดกล่าวถึงลักษณะของสิ่งมีชีวิตในอาณาจักร Fungi ได้ถูกต้อง", options: ["สร้างอาหารเอง", "มีผนังเซลล์ประกอบด้วยเซลลูโลส", "เซลล์มีไคตินในผนังเซลล์", "เซลล์ไม่มีเยื่อหุ้มนิวเคลียส"], answer: "เซลล์มีไคตินในผนังเซลล์", explanation: "สิ่งมีชีวิตในอาณาจักร Fungi มีผนังเซลล์ประกอบด้วยไคติน (Chitin) เป็นลักษณะเฉพาะ แตกต่างจากพืชที่มีเซลลูโลส" },
    { id: "post_q7", question: "ข้อใดคือสิ่งมีชีวิตในอาณาจักร Monera", options: ["แบคทีเรีย", "อะมีบา", "เห็ดรา", "แพลงก์ตอน"], answer: "แบคทีเรีย", explanation: "แบคทีเรียเป็นสิ่งมีชีวิตเซลล์เดียวไม่มีเยื่อหุ้มนิวเคลียส จัดอยู่ในอาณาจักร Monera" },
    { id: "post_q8", question: "ชื่อวิทยาศาสตร์ Homo erectus หมายถึงสิ่งมีชีวิตใด", options: ["มนุษย์ยุกใหม่", "มนุษย์ยุกกลาง", "มนุษย์โบราณ", "ไม่มีข้อถูก"], answer: "มนุษย์โบราณ", explanation: "Homo erectus เป็นชื่อวิทยาศาสตร์ของมนุษย์ในยุคโบราณที่สูญพันธ์ไปแล้ว ซึ่งอยู่ในอาณาจักร Animalia ชั้น Mammalia" },
    { id: "post_q9", question: "สิ่งมีชีวิตใน Phylum Mollusca ตัวอย่างใดต่อไปนี้ถูกต้อง", options: ["ปลิงทะเล", "หอยทาก", "ดาวทะเล", "เห็ดรา"], answer: "หอยทาก", explanation: "หอยทากจัดอยู่ใน Phylum Mollusca ซึ่งมีลักษณะเด่นคือมีลำตัวนุ่มและบางชนิดมีเปลือกแข็งหุ้ม" },
    { id: "post_q10", question: "สิ่งมีชีวิตในข้อใดจัดอยู่ใน Phylum Chordata", options: ["แมงกะพรุน", "กบ", "หอย", "แมงป่อง"], answer: "กบ", explanation: "กบจัดอยู่ใน Phylum Chordata เพราะมี notochord ในระยะตัวอ่อน และเป็นสัตว์มีกระดูกสันหลัง" },
    { id: "post_q11", question: "ข้อใดกล่าวถึงลักษณะของสัตว์ใน Phylum Echinodermata ได้ถูกต้อง", options: ["มีเปลือกแข็ง", "มีหนามที่ผิวหนังและระบบท่อน้ำ", "มีขาเป็นข้อปล้อง", "ไม่มีโครงสร้างแข็งแรง"], answer: "มีหนามที่ผิวหนังและระบบท่อน้ำ", explanation: "สัตว์ใน Phylum Echinodermata เช่น ปลาดาว มีลักษณะเด่นคือมีหนามที่ผิวหนังและระบบท่อน้ำช่วยในการเคลื่อนไหว" },
    { id: "post_q12", question: "ข้อใดไม่ใช่สิ่งมีชีวิตยูคาริโอต", options: ["อะมีบา", "เห็ดรา", "แบคทีเรีย", "ยูกลีนา"], answer: "แบคทีเรีย", explanation: "แบคทีเรียเป็นโปรคาริโอต ไม่มีเยื่อหุ้มนิวเคลียส ส่วนที่เหลือเป็นยูคาริโอตทั้งหมด" },
    { id: "post_q13", question: "ข้อใดต่อไปนี้เป็นสิ่งมีชีวิตที่มีเซลล์เดียวทั้งหมด", options: ["แบคทีเรีย ยูกลีนา อะมีบา", "เห็ดรา แบคทีเรีย อะมีบา", "ยูกลีนา เฟิร์น เห็ด", "อะมีบา ยีสต์ มอส"], answer: "แบคทีเรีย ยูกลีนา อะมีบา", explanation: "แบคทีเรีย ยูกลีนา และอะมีบา เป็นสิ่งมีชีวิตเซลล์เดียวทั้งหมด" },
    { id: "post_q14", question: "ข้อใดกล่าวถึงลักษณะของ Phylum Platyhelminthes ได้ถูกต้อง", options: ["ลำตัวกลม", "ลำตัวแบนปากเดียวไม่มีช่องว่างภายใน", "มีขาเป็นข้อปล้อง", "ลำตัวมีเปลือกแข็ง"], answer: "ลำตัวแบนปากเดียวไม่มีช่องว่างภายใน", explanation: "Phylum Platyhelminthes หรือพยาธิตัวแบน มีลักษณะเด่นคือลำตัวแบน ปากเดียว ไม่มีช่องว่างในลำตัว" },
    { id: "post_q15", question: "ข้อใดเป็นชื่อวิทยาศาสตร์ที่ถูกต้องตามหลัก Binomial nomenclature", options: ["panthera leo", "Panthera Leo", "Panthera leo", "panthera Leo"], answer: "Panthera leo", explanation: "ชื่อวิทยาศาสตร์ที่ถูกต้อง คำแรกคือชื่อสกุล (Genus) ขึ้นต้นตัวใหญ่ คำที่สองคือชื่อชนิด (species) ตัวเล็กทั้งหมด" },
    { id: "post_q16", question: "Phylum Nematoda มีลักษณะสำคัญข้อใด", options: ["ลำตัวแบน", "ลำตัวกลมเรียวยาว ไม่มีปล้อง", "มีเปลือกแข็ง", "มีขาเป็นข้อปล้อง"], answer: "ลำตัวกลมเรียวยาว ไม่มีปล้อง", explanation: "Phylum Nematoda เป็นสัตว์ลำตัวกลมเรียวยาว ไม่มีปล้อง เช่น พยาธิเส้นด้าย" },
    { id: "post_q17", question: "สัตว์กลุ่ม Mammalia มีลักษณะเด่นอะไร", options: ["มีปีก", "มีขนปกคลุมและเลี้ยงลูกด้วยนม", "มีเปลือกแข็ง", "หายใจด้วยเหงือก"], answer: "มีขนปกคลุมและเลี้ยงลูกด้วยนม", explanation: "สัตว์เลี้ยงลูกด้วยนม (Mammalia) มีลักษณะเด่นคือมีขนปกคลุมร่างกายและเลี้ยงลูกด้วยนม" },
    { id: "post_q18", question: "ข้อใดกล่าวถึงลักษณะของอาณาจักร Plantae ได้ถูกต้อง", options: ["สร้างอาหารเองโดยสังเคราะห์แสง", "เคลื่อนไหวได้อิสระ", "ไม่มีเยื่อหุ้มนิวเคลียส", "กินสิ่งมีชีวิตอื่นเป็นอาหาร"], answer: "สร้างอาหารเองโดยสังเคราะห์แสง", explanation: "สิ่งมีชีวิตในอาณาจักร Plantae เช่น ต้นไม้ต่างๆ สามารถสร้างอาหารเองโดยกระบวนการสังเคราะห์แสง" },
    { id: "post_q19", question: "สัตว์ใน Phylum Annelida ตัวอย่างใดถูกต้อง", options: ["ไส้เดือนดิน", "ปลาหมึก", "ดาวทะเล", "กบ"], answer: "ไส้เดือนดิน", explanation: "สัตว์ใน Phylum Annelida เช่น ไส้เดือนดิน มีลำตัวแบ่งเป็นปล้องชัดเจน" },
    { id: "post_q20", question: "ข้อใดกล่าวถึงความสำคัญของการจัดจำแนกสิ่งมีชีวิตได้ถูกต้อง", options: ["เพื่อความสวยงาม", "เพื่อให้เรียกชื่อสิ่งมีชีวิตแตกต่างกันในแต่ละประเทศ", "เพื่อความเข้าใจและศึกษาความสัมพันธ์ของสิ่งมีชีวิตได้อย่างเป็นระบบ", "เพื่อให้สิ่งมีชีวิตอยู่ร่วมกันง่ายขึ้น"], answer: "เพื่อความเข้าใจและศึกษาความสัมพันธ์ของสิ่งมีชีวิตได้อย่างเป็นระบบ", explanation: "การจัดจำแนกสิ่งมีชีวิตช่วยให้เข้าใจโครงสร้าง ความสัมพันธ์ และการศึกษาสิ่งมีชีวิตได้อย่างมีระบบ" }
        ]
    },
    "endocrine-system": {
        ...course["endocrine-system"],
        preTest: [
            { id: "pre_e1", question: "ฮอร์โมนที่ควบคุมระดับน้ำตาลในเลือดคือข้อใด?", options: ["อะดรีนาลีน", "ไทรอยด์ฮอร์โมน", "อินซูลิน", "โกรทฮอร์โมน"], answer: "อินซูลิน", explanation: "อินซูลินเป็นฮอร์โมนที่สำคัญในการลดระดับน้ำตาลในเลือด" }
        ],
        postTest: [
            { id: "post_e1", question: "ต่อมไร้ท่อใดที่ถูกเรียกว่า 'Master Gland' เพราะควบคุมการทำงานของต่อมอื่นๆ?", options: ["ต่อมไทรอยด์", "ต่อมใต้สมอง", "ต่อมหมวกไต", "ตับอ่อน"], answer: "ต่อมใต้สมอง", explanation: "ต่อมใต้สมอง หรือ Pituitary Gland มักถูกเรียกว่า Master Gland เนื่องจากเป็นต่อมที่ควบคุมการหลั่งฮอร์โมนของต่อมอื่นๆ" }
        ]
    },
    "genetics": {
        ...course["genetics"],
        preTest: [
            { id: "pre_g1", question: "อะไรคือหน่วยพันธุกรรมพื้นฐานที่กำหนดลักษณะของสิ่งมีชีวิต?", options: ["เซลล์", "ยีน", "โปรตีน", "ไขมัน"], answer: "ยีน", explanation: "ยีนเป็นหน่วยพันธุกรรมที่อยู่บน DNA และเป็นตัวกำหนดลักษณะทางพันธุกรรม" }
        ],
        postTest: [
            { id: "post_g1", question: "ใครคือผู้คิดค้นกฎการถ่ายทอดลักษณะทางพันธุกรรมที่สำคัญ?", options: ["ชาร์ลส์ ดาร์วิน", "เกรกอร์ เมนเดล", "หลุยส์ ปาสเตอร์", "เจมส์ วัตสัน"], answer: "เกรกอร์ เมนเดล", explanation: "เกรกอร์ เมนเดล เป็นผู้คิดค้นกฎการถ่ายทอดลักษณะทางพันธุกรรมจากการศึกษาในถั่วลันเตา" }
        ]
    },
    "ecology": {
        ...course["ecology"],
        preTest: [
            { id: "pre_eco1", question: "ข้อใดไม่ใช่องค์ประกอบทางชีวภาพของระบบนิเวศ?", options: ["ผู้ผลิต", "ผู้บริโภค", "ผู้ย่อยสลาย", "แสงอาทิตย์"], answer: "แสงอาทิตย์", explanation: "แสงอาทิตย์เป็นองค์ประกอบทางกายภาพ (สิ่งไม่มีชีวิต)" }
        ],
        postTest: [
            { id: "post_eco1", question: "สิ่งมีชีวิตใดที่ทำหน้าที่เป็น 'ผู้ผลิต' ในระบบนิเวศ?", options: ["สัตว์กินพืช", "สัตว์กินเนื้อ", "พืช", "เชื้อรา"], answer: "พืช", explanation: "พืชเป็นผู้ผลิตเนื่องจากสามารถสังเคราะห์แสงสร้างอาหารเองได้" }
        ]
    },
    "cell-biology": {
        ...course["cell-biology"],
        preTest: [
            { id: "pre_c1", question: "อะไรคือหน่วยพื้นฐานที่เล็กที่สุดของสิ่งมีชีวิต?", options: ["โมเลกุล", "เซลล์", "อวัยวะ", "เนื้อเยื่อ"], answer: "เซลล์", explanation: "เซลล์เป็นหน่วยโครงสร้างและหน้าที่ที่เล็กที่สุดของสิ่งมีชีวิต" }
        ],
        postTest: [
            { id: "post_c1", question: "ออร์แกเนลล์ใดที่ทำหน้าที่สร้างพลังงานให้กับเซลล์?", options: ["นิวเคลียส", "ไรโบโซม", "ไมโทคอนเดรีย", "คลอโรพลาสต์"], answer: "ไมโทคอนเดรีย", explanation: "ไมโทคอนเดรียเป็นแหล่งผลิตพลังงานหลักของเซลล์ผ่านกระบวนการหายใจระดับเซลล์" }
        ]
    },
    "human-anatomy": {
        ...course["human-anatomy"],
        preTest: [
            { id: "pre_h1", question: "อวัยวะใดทำหน้าที่หลักในการสูบฉีดเลือดไปเลี้ยงทั่วร่างกาย?", options: ["ปอด", "ตับ", "ไต", "หัวใจ"], answer: "หัวใจ", explanation: "หัวใจเป็นอวัยวะสำคัญในระบบไหลเวียนโลหิต ทำหน้าที่สูบฉีดเลือด" }
        ],
        postTest: [
            { id: "post_h1", question: "หน้าที่หลักของระบบโครงกระดูกคืออะไร?", options: ["ย่อยอาหาร", "หายใจ", "ค้ำจุนร่างกายและป้องกันอวัยวะ", "ผลิตฮอร์โมน"], answer: "ค้ำจุนร่างกายและป้องกันอวัยวะ", explanation: "ระบบโครงกระดูกทำหน้าที่หลักในการค้ำจุนร่างกายและป้องกันอวัยวะภายในที่บอบบาง" }
        ]
    }
};


// Function to show custom message box
function showMessageBox(title, body, callback = null) {
    const messageBox = document.getElementById('messageBox');
    const messageBoxTitle = document.getElementById('messageBoxTitle');
    const messageBoxBody = document.getElementById('messageBoxBody');
    const messageBoxCloseBtn = document.getElementById('messageBoxCloseBtn');

    messageBoxTitle.textContent = title;
    messageBoxBody.textContent = body;
    messageBox.classList.remove('hidden');
    messageBoxCloseBtn.focus({preventScroll: true});

    messageBoxCloseBtn.onclick = () => {
        messageBox.classList.add('hidden');
        if (callback && typeof callback === 'function') {
            callback(); // Execute callback after modal is hidden
        }
    };
}


// อัปเดตแถบขั้นตอน (stepper) ด้านบนตาม section ที่แสดงอยู่
const SECTION_STEP = {
    preTestSection: 1,
    taxonomyIntroSection: 2,
    kingdomSelectionSection: 3,
    contentSection: 3,
    postTestSection: 4,
    scoreSummarySection: 5
};
function updateStepper(sectionId) {
    const current = SECTION_STEP[sectionId];
    if (!current) return;
    document.querySelectorAll('#lessonStepper .step').forEach(step => {
        const n = Number(step.dataset.step);
        step.classList.toggle('is-done', n < current);
        step.classList.toggle('is-current', n === current);
        if (n === current) step.setAttribute('aria-current', 'step');
        else step.removeAttribute('aria-current');
        // เส้นเชื่อมก่อนหน้าขั้นนี้
        const line = step.previousElementSibling;
        if (line && line.classList.contains('step-line')) line.classList.toggle('is-done', n <= current);
    });
}

// Function to show/hide sections
function showSection(sectionId) {
    updateStepper(sectionId);
    document.getElementById('testTrack').hidden = !['preTestSection','postTestSection'].includes(sectionId);
    window.scrollTo({ top: 0, behavior: 'instant' });

    const sections = ['preTestSection', 'taxonomyIntroSection', 'kingdomSelectionSection', 'contentSection', 'postTestSection', 'scoreSummarySection'];
    const dynamicBackButtonsContainer = document.getElementById('dynamicBackButtons');

    // Clear all dynamic back buttons first
    if (dynamicBackButtonsContainer) {
        dynamicBackButtonsContainer.innerHTML = '';
    }

    sections.forEach(id => {
        const section = document.getElementById(id);
        if (section) {
            if (id === sectionId) {
                section.classList.add('active');
                section.classList.remove('hidden');
                // Add dynamic back buttons based on sectionId
                if (dynamicBackButtonsContainer) {
                    let backButton = null;
                    if (sectionId === 'taxonomyIntroSection') {
                        backButton = createBackButton(
                            'backFromTaxonomyIntroToPreTestBtn',
                            'กลับไปทำแบบทดสอบก่อนเรียน',
                            'M10 18a8 8 0 100-16 8 8 0 000 16zm.707-10.293a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L9.414 11H13a1 1 0 100-2H9.414l1.293-1.293z',
                            () => {
                                showSection('preTestSection');
                                // Ensure questions are rendered with previous answers and disabled for review
                                renderQuestions(window.currentLessonData.preTest, 'preTestQuestions', 'pre', true, userPreTestAnswers);
                                document.getElementById('submitPreTestBtn').disabled = true; // Keep disabled after review
                                document.getElementById('preTestResult').classList.remove('hidden'); // Ensure result is visible for review
                                document.getElementById('continueToContentBtn').classList.remove('hidden'); // Show continue button
                            }
                        );
                    } else if (sectionId === 'kingdomSelectionSection') {
                        backButton = createBackButton(
                            'backFromKingdomSelectionToTaxonomyIntroBtn',
                            'กลับไปภาพรวมอนุกรมวิธาน',
                            'M10 18a8 8 0 100-16 8 8 0 000 16zm.707-10.293a1 1 0 00-1.414-1.414l-3 3a1 1 0 000 1.414l3 3a1 1 0 001.414-1.414L9.414 11H13a1 1 0 100-2H9.414l1.293-1.293z',
                            () => {
                                showTaxonomyOverview();
                            }
                        );
                    }
                    // The 'backToKingdomSelectionBtn' is a static button within the contentSection HTML
                    // and its event listener is attached once on DOMContentLoaded.
                    // No dynamic creation needed here for it.

                    if (backButton) {
                        dynamicBackButtonsContainer.appendChild(backButton);
                    }
                }
            } else {
                section.classList.remove('active');
                section.classList.add('hidden');
            }
        }
    });
}

// Function to create a back button dynamically
function createBackButton(id, text, iconPathD, onClickHandler) {
    const button = document.createElement('button');
    button.id = id;
    button.className = "eb-btn eb-btn-ghost mb-2";
    button.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
            <path fill-rule="evenodd" d="${iconPathD}" clip-rule="evenodd" />
        </svg>
        ${text}
    `;
    button.addEventListener('click', onClickHandler);
    return button;
}

// Function to generate questions (for both pre and post tests)
// ทั้งก่อนและหลังเรียนใช้แถบความคืบหน้าเดียวกัน
function updateTestTrack(container) {
    const questions = [...container.querySelectorAll('.question-item')];
    const pending = questions.filter(item => !item.querySelector('input:checked'));
    const reviewed = Boolean(container.querySelector('input:disabled'));
    const progress = document.getElementById('testProgress');
    const jump = document.getElementById('testJump');
    if (container.id === 'preTestQuestions') {
        document.querySelector('#preTestSection .section-sub').textContent = reviewed
            ? 'ทบทวนเฉลยด้านล่าง หรือกด “ไปที่บทเรียน” เพื่อเรียนต่อ'
            : 'เลือกคำตอบข้อละ 1 ตัวเลือก แล้วส่งคำตอบเพื่อเริ่มเรียน';
    }
    progress.max = questions.length;
    progress.value = questions.length - pending.length;
    document.getElementById('testCount').textContent = reviewed
        ? 'ดูเฉลย ' + questions.length + ' ข้อ'
        : 'ตอบแล้ว ' + progress.value + ' / ' + progress.max + ' ข้อ';

    const pre = container.id === 'preTestQuestions';
    if (reviewed) {
        jump.textContent = pre ? 'ไปที่บทเรียน →' : 'ดูสรุปคะแนน →';
        jump.onclick = () => document.getElementById(pre ? 'continueToContentBtn' : 'viewScoresBtn').click();
    } else {
        jump.textContent = pending.length ? 'ไปข้อที่ยังไม่ตอบ ↓' : 'ไปที่ปุ่มส่ง ↓';
        jump.onclick = () => {
            const target = pending[0] || document.getElementById(pre ? 'submitPreTestBtn' : 'submitPostTestBtn');
            target.focus({preventScroll: true});
            target.scrollIntoView({block: 'start'});
        };
    }
}

function renderQuestions(questions, containerId, testType, showAnswers = false, userAnswers = {}) {
    const container = document.getElementById(containerId);
    if (!container) {
        console.error(`ไม่พบคอนเทนเนอร์ ${containerId}`);
        return;
    }
    container.innerHTML = ''; // Clear previous questions

    questions.forEach((q, index) => {
        const userAnswerObj = userAnswers[q.id]; // Get the stored answer object for this question
        const isSelectedAndCorrect = userAnswerObj && userAnswerObj.selected === q.answer;
        const selectedOptionText = userAnswerObj ? userAnswerObj.selected : 'ไม่ได้เลือก';
        
        const questionHtml = `
            <div role="group" tabindex="-1" aria-labelledby="${testType}-question-${index}" class="question-item ${showAnswers ? (isSelectedAndCorrect ? 'correct' : 'incorrect') : ''}" data-question-id="${q.id}">
                <p id="${testType}-question-${index}"><span class="question-number">${index + 1}</span> ${q.question}</p>
                <div class="options-group">
                    ${q.options.map((option) => {
                        const isSelected = userAnswerObj && userAnswerObj.selected === option;
                        let labelClass = '';
                        
                        if (showAnswers) {
                            if (option === q.answer) {
                                labelClass += ' correct-answer-highlight'; // Always highlight the correct answer
                            }
                            if (isSelected) {
                                if (isSelectedAndCorrect) {
                                    labelClass += ' selected-correct'; // Highlight selected if correct
                                } else {
                                    labelClass += ' selected-incorrect'; // Highlight selected if incorrect
                                }
                            }
                        }
                        return `
                            <label class="flex items-center ${labelClass.trim()}">
                                <input type="radio" name="${testType}_q${q.id}" value="${option}" class="mr-2" 
                                    ${isSelected ? 'checked' : ''} ${showAnswers ? 'disabled' : ''}>
                                <span>${option}</span>
                            </label>
                        `;
                    }).join('')}
                </div>
                <div class="question-explanation mt-4 p-3 rounded-md ${showAnswers ? (isSelectedAndCorrect ? 'bg-green-100' : 'bg-red-100') : ''}" 
                     style="display: ${showAnswers ? 'block' : 'none'};">
                    <p><strong>${showAnswers ? (isSelectedAndCorrect ? `<span class="text-green-700">${selectedOptionText} ถูกต้อง</span>` : `<span class="text-red-700">${selectedOptionText} ยังไม่ถูกต้อง</span><br><span class="text-blue-700">คำตอบที่ถูกต้องคือ ${q.answer}</span>`) : ''}</strong><br>${q.explanation}</p>
                </div>
            </div>
        `;
        container.insertAdjacentHTML('beforeend', questionHtml);
    });
    container.onchange = () => updateTestTrack(container);
    updateTestTrack(container);
}


// Function to check answers and calculate score
function checkAnswers(questions, containerId, resultId, testType) { 
    let score = 0;
    const container = document.getElementById(containerId);
    const resultDisplay = document.getElementById(resultId);
    
    if (!container || !resultDisplay) {
        console.error(`ไม่พบคอนเทนเนอร์ ${containerId} หรือ ${resultId} สำหรับตรวจสอบคำตอบ`);
        return { score: 0, answers: {} };
    }

    const currentTestAnswers = {};
    let allAnswered = true; // Flag to check if all questions have been answered

    // First pass: Collect all selected answers and check if all questions are answered
    questions.forEach(q => {
        const questionItem = container.querySelector(`.question-item[data-question-id="${q.id}"]`);
        if (!questionItem) return;

        const selectedOption = questionItem.querySelector(`input[name="${testType}_q${q.id}"]:checked`);
        const selectedValue = selectedOption ? selectedOption.value : null;

        if (selectedValue === null) {
            allAnswered = false; // Set flag to false if any question is not answered
        }
        
        // Store selected value and initial correctness (will be fully determined in second pass)
        currentTestAnswers[q.id] = { selected: selectedValue, correct: false };
    });

    // If not all questions are answered, show message and stop
    if (!allAnswered) {
        showMessageBox("ยังตอบไม่ครบ", "กดตกลงเพื่อไปยังข้อแรกที่ยังไม่ได้ตอบ", () => {
            document.getElementById('testJump').click();
        });
        return { score: -1, answers: {} }; // Return -1 to indicate incomplete
    }

    // Second pass: Calculate score, update UI, and store final answers
    questions.forEach(q => {
        const questionItem = container.querySelector(`.question-item[data-question-id="${q.id}"]`);
        if (!questionItem) return;

        const selectedOption = questionItem.querySelector(`input[name="${testType}_q${q.id}"]:checked`);
        const explanationDiv = questionItem.querySelector('.question-explanation');
        const labels = questionItem.querySelectorAll('label');

        // Clear previous highlight classes before re-applying
        labels.forEach(label => {
            label.classList.remove('selected-correct', 'selected-incorrect', 'correct-answer-highlight');
        });

        const selectedValue = selectedOption ? selectedOption.value : null;
        const isCorrect = selectedValue === q.answer; // Determine correctness for this question

        if (isCorrect) {
            score++;
            questionItem.classList.add('correct');
            if (selectedOption) selectedOption.parentElement.classList.add('selected-correct');
        } else {
            questionItem.classList.add('incorrect');
            if (selectedOption) selectedOption.parentElement.classList.add('selected-incorrect');
            // Highlight the correct answer when an incorrect one is selected
            const correctAnswerLabel = questionItem.querySelector(`input[value="${q.answer}"]`);
            if (correctAnswerLabel) {
                correctAnswerLabel.parentElement.classList.add('correct-answer-highlight');
            }
        }

        // Update explanation text with status and display it
        let explanationHeader = '';
        if (isCorrect) {
            explanationHeader = `<span class="text-green-700">${selectedValue} ถูกต้อง</span>`;
        } else {
            explanationHeader = `<span class="text-red-700">${selectedValue || 'ไม่ได้เลือก'} ยังไม่ถูกต้อง</span><br><span class="text-blue-700">คำตอบที่ถูกต้องคือ ${q.answer}</span>`;
        }
        if (explanationDiv) {
            explanationDiv.innerHTML = `<p><strong>${explanationHeader}</strong><br>${q.explanation}</p>`;
            explanationDiv.style.display = 'block'; // Show explanation
            explanationDiv.style.backgroundColor = isCorrect ? '#d1fae5' : '#fee2e2'; // Set background color
        }
        
        // Update the correctness in currentTestAnswers for this question
        currentTestAnswers[q.id].correct = isCorrect;
    });

    resultDisplay.textContent = `คุณทำถูก ${score} ข้อ จาก ${questions.length} ข้อ`;
    resultDisplay.classList.remove('hidden');
    
    // Disable all radio buttons after successful submission
    container.querySelectorAll('input[type="radio"]').forEach(radio => radio.disabled = true);

    // Store answers globally based on test type
    if (testType === 'pre') {
        userPreTestAnswers = currentTestAnswers;
    } else if (testType === 'post') {
        userPostTestAnswers = currentTestAnswers;
    }

    return { score, answers: currentTestAnswers };
}

// Function to save score to Firestore
async function saveScore(lessonId, testType, score, answers) { // Added 'answers' parameter
    if (!currentUserId || !lessonId) {
        console.error("ไม่สามารถบันทึกคะแนนได้: ผู้ใช้ยังไม่ได้เข้าสู่ระบบหรือไม่มีรหัสบทเรียน");
        showMessageBox("ข้อผิดพลาด", "ไม่สามารถบันทึกคะแนนได้ กรุณาเข้าสู่ระบบอีกครั้ง");
        return;
    }

    const scoreDocRef = doc(db, `artifacts/${appId}/users/${currentUserId}/lesson_scores`, lessonId);
    const dataToSave = {
        lastUpdated: new Date().toISOString()
    };

    if (testType === 'pre') {
        dataToSave.preScore = score;
        dataToSave.userPreTestAnswers = answers; // Save the full answers object
    } else if (testType === 'post') {
        dataToSave.postScore = score;
        dataToSave.userPostTestAnswers = answers; // Save the full answers object
    }

    try {
        await setDoc(scoreDocRef, dataToSave, { merge: true });
        console.log(`บันทึกคะแนน ${testType} สำเร็จสำหรับบทเรียน ${lessonId}: ${score}`);

        // ** NEW: Send score data to Google Apps Script (Single Sheet) **
        if (GOOGLE_APPS_SCRIPT_WEB_APP_URL && GOOGLE_APPS_SCRIPT_WEB_APP_URL !== 'https://script.google.com/macros/s/AKfycby3yHKre1_e5YdHLVDx7qvLecVZf7t2mN9UeCTMFTPUbgs5HNd4A69nW1MrFE3QzEkW/exec') {
            // Ensure currentUserProfile is loaded before sending score data
            if (Object.keys(currentUserProfile).length === 0 || currentUserProfile.studentId === undefined || currentUserProfile.studentId === null) {
                // If profile is not fully loaded or studentId is missing, try to fetch it now.
                const userProfileRef = doc(db, `artifacts/${appId}/users/${currentUserId}/profiles`, "userProfile");
                const userProfileSnap = await getDoc(userProfileRef);
                if (userProfileSnap.exists()) {
                    currentUserProfile = userProfileSnap.data();
                    console.log("Refreshed user profile for score sync:", currentUserProfile);
                } else {
                    console.warn("User profile not found for score sync. Cannot send full data to Google Sheet.");
                    showMessageBox("ข้อควรทราบ", "โปรดกรอกข้อมูลโปรไฟล์ของคุณให้ครบถ้วน (โดยเฉพาะ เลขประจำตัว) เพื่อให้ข้อมูลคะแนนปรากฏใน Google Sheet ได้สมบูรณ์");
                    return; // Stop here if studentId cannot be determined
                }
            }

            // Ensure studentId is available and valid before sending
            if (currentUserProfile.studentId === undefined || currentUserProfile.studentId === null) {
                console.error("ไม่สามารถส่งข้อมูลคะแนนไป Google Sheet ได้: ไม่พบ 'เลขประจำตัว' ในโปรไฟล์ผู้ใช้");
                showMessageBox("ข้อผิดพลาด", "ไม่สามารถส่งข้อมูลคะแนนไป Google Sheet ได้ โปรดกรอก 'เลขประจำตัว' ในโปรไฟล์ของคุณก่อน");
                return;
            }

            try {
                const scoreDataToSend = {
                    type: 'score', // Indicate data type
                    data: {
                        uid: currentUserId, // Firebase UID (for internal tracking if needed)
                        lessonId: lessonId, // For internal tracking in Apps Script if needed for future logic
                        studentId: currentUserProfile.studentId, // 'เลขประจำตัว' for Sheets lookup
                        fullName: currentUserProfile.fullName || '',
                        class: currentUserProfile.class || '',
                        preScore: dataToSave.preScore,
                        postScore: dataToSave.postScore
                    }
                };
                console.log("กำลังส่งข้อมูลคะแนนไปยัง Google Apps Script (ชีทเดียว):", scoreDataToSend);
                const response = await fetch(GOOGLE_APPS_SCRIPT_WEB_APP_URL, {
                    method: 'POST',
                    mode: 'cors', // Enable CORS
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(scoreDataToSend)
                });

                const result = await response.json();
                if (result.status === 'success') {
                    console.log("ส่งข้อมูลคะแนนไป Google Sheet สำเร็จ:", result.message);
                } else {
                    console.error("ข้อผิดพลาดในการส่งข้อมูลคะแนนไป Google Sheet:", result.message);
                }
            } catch (appsScriptError) {
                console.error("ข้อผิดพลาดในการเชื่อมต่อ Google Apps Script สำหรับคะแนน:", appsScriptError);
            }
        } else {
            console.warn("ไม่ได้ตั้งค่า GOOGLE_APPS_SCRIPT_WEB_APP_URL หรือยังเป็นค่าเริ่มต้น ไม่สามารถส่งข้อมูลคะแนนไป Google Sheet ได้");
        }

    } catch (error) {
        console.error(`ข้อผิดพลาดในการบันทึกคะแนน ${testType} สำหรับบทเรียน ${lessonId}:`, error.message);
        showMessageBox("ข้อผิดพลาด", `ไม่สามารถบันทึกคะแนน${testType}ได้: ${error.message}`);
    }
}

// Function to load lesson content or kingdom selection
async function loadLesson(lessonId) {
    window.currentLessonData = window.lessonsData[lessonId];
    if (!window.currentLessonData) {
        console.error("Lesson data not found for:", lessonId);
        showMessageBox("ข้อผิดพลาด", "บทเรียนนี้ยังไม่มีในขณะนี้ โปรดรอการพัฒนา", () => {
            window.location.href = "home.html"; // Redirect back if lesson not found
        });
        return;
    }

    document.getElementById('lessonTitle').textContent = window.currentLessonData.title;

    // Fetch current user profile to be ready for sending to Apps Script
    // This is now done once user is authenticated
    if (currentUserId) { // Only fetch if user ID is available
        const userProfileRef = doc(db, `artifacts/${appId}/users/${currentUserId}/profiles`, "userProfile");
        try {
            const userProfileSnap = await getDoc(userProfileRef);
            if (userProfileSnap.exists()) {
                currentUserProfile = userProfileSnap.data();
            } else {
                currentUserProfile = {
                    fullName: auth.currentUser?.displayName || '',
                    class: '',
                    studentId: null
                };
            }
            console.log("Loaded current user profile on auth state change:", currentUserProfile);
        } catch (error) {
            console.error("Error loading user profile on auth state change:", error);
            currentUserProfile = {
                fullName: auth.currentUser?.displayName || '',
                class: '',
                studentId: null
            };
        }
    }


    // Always start with Pre-test section, then load state
    showSection('preTestSection');
    loadSavedLessonState(lessonId); // Call a new function to handle loading state
}

// New function to load saved lesson state from Firestore
async function loadSavedLessonState(lessonId) {
    // Only attempt to load if user is logged in
    if (!currentUserId) {
        console.log("No currentUserId, skipping loadSavedLessonState. Rendering fresh pre-test.");
        renderQuestions(window.currentLessonData.preTest, 'preTestQuestions', 'pre');
        document.getElementById('continueToContentBtn').classList.add('hidden'); // Ensure hidden initially
        document.getElementById('submitPreTestBtn').disabled = false; // Ensure enabled
        return;
    }

    const scoreDocRef = doc(db, `artifacts/${appId}/users/${currentUserId}/lesson_scores`, lessonId);
    try {
        const docSnap = await getDoc(scoreDocRef);
        if (docSnap.exists()) {
            const savedData = docSnap.data();
            console.log("Saved lesson data found:", savedData);

            // Load pre-test state
            if (savedData.userPreTestAnswers) {
                userPreTestAnswers = savedData.userPreTestAnswers;
                preTestScore = savedData.preScore || 0; // Ensure score is loaded too
                console.log("Pre-test answers loaded. Rendering in review mode.");
                // Render pre-test with saved answers and show explanations
                renderQuestions(window.currentLessonData.preTest, 'preTestQuestions', 'pre', true, userPreTestAnswers);
                document.getElementById('preTestResult').textContent = `คุณทำถูก ${preTestScore} ข้อ จาก ${window.currentLessonData.preTest.length} ข้อ`;
                document.getElementById('preTestResult').classList.remove('hidden');
                document.getElementById('continueToContentBtn').classList.remove('hidden'); // Show continue button
                document.getElementById('submitPreTestBtn').disabled = true; // Disable submit button
            } else {
                console.log("No saved pre-test answers for this lesson. Rendering fresh pre-test.");
                renderQuestions(window.currentLessonData.preTest, 'preTestQuestions', 'pre');
                document.getElementById('continueToContentBtn').classList.add('hidden'); // Hide continue button
                document.getElementById('submitPreTestBtn').disabled = false; // Ensure submit button is enabled
            }

            // Load post-test state (to enable "View Scores" if completed)
            if (savedData.userPostTestAnswers) {
                userPostTestAnswers = savedData.userPostTestAnswers;
                postTestScore = savedData.postScore || 0;
                // If post-test was completed, show view scores button
                if (document.getElementById('viewScoresBtn')) {
                    document.getElementById('viewScoresBtn').classList.remove('hidden');
                }
            } else {
                if (document.getElementById('viewScoresBtn')) {
                    document.getElementById('viewScoresBtn').classList.add('hidden');
                }
            }

        } else {
            console.log("No saved lesson data found for this user/lesson. Rendering fresh pre-test.");
            renderQuestions(window.currentLessonData.preTest, 'preTestQuestions', 'pre');
            document.getElementById('continueToContentBtn').classList.add('hidden'); // Hide continue button
            document.getElementById('submitPreTestBtn').disabled = false; // Ensure submit button is enabled
        }
    } catch (error) {
        console.error("ข้อผิดพลาดในการโหลดข้อมูลบทเรียนที่บันทึกไว้:", error.message);
        showMessageBox("ข้อผิดพลาด", "ไม่สามารถโหลดข้อมูลบทเรียนที่บันทึกไว้ได้: " + error.message);
        // Fallback to rendering fresh pre-test if load fails
        renderQuestions(window.currentLessonData.preTest, 'preTestQuestions', 'pre');
        document.getElementById('continueToContentBtn').classList.add('hidden');
        document.getElementById('submitPreTestBtn').disabled = false;
    }
}

function showTaxonomyOverview() {
    showSection('taxonomyIntroSection');
    document.getElementById('generalIntroTitle').textContent = "ภาพรวมการจำแนกสิ่งมีชีวิต";
    const intro = document.getElementById('generalIntroContent');
    const content = window.currentLessonData.content;
    intro.innerHTML = content.introductionText;
    renderMaterials(intro, content);
    renderGeneralTaxonomyVideos();
}

function renderGeneralTaxonomyVideos() {
    const generalIntroContent = document.getElementById('generalIntroContent');
    if (currentLessonId === 'taxonomy' && window.currentLessonData.content.generalVideoUrls && generalIntroContent) {
        const videoHtmlArray = window.currentLessonData.content.generalVideoUrls.map((url, index) => `
            <h3 class="media-title">วิดีโอตอนที่ ${index + 1}</h3>
            <div class="video-responsive">
                <iframe src="${url}?autoplay=0&controls=1&modestbranding=1&rel=0" 
                        title="วิดีโอการจำแนกสิ่งมีชีวิต ตอนที่ ${index + 1}" frameborder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
            </div>
        `);
        generalIntroContent.insertAdjacentHTML('beforeend', videoHtmlArray.join(''));
    }
}

function renderKingdomSelection() {
    const kingdomCardsContainer = document.getElementById('kingdomCardsContainer');
    if (!kingdomCardsContainer) return;
    kingdomCardsContainer.replaceChildren();
    const kingdoms = window.currentLessonData.content.kingdoms;
    for (const key in kingdoms) {
        const kingdom = kingdoms[key];
        const cardHtml = `
            <div class="kingdom-card" data-kingdom-id="${key}" tabindex="0" role="button">
                <span class="kingdom-card-icon">
                    <img src="${kingdom.icon}" width="72" height="72" alt="">
                </span>
                <h3>${kingdom.name.split(' (')[0]}</h3>
                <p>${kingdom.name.split(' (')[1]?.slice(0, -1) || ''}</p>
                <svg class="eb-icon" aria-hidden="true"><use href="assets/icons.svg#arrow"/></svg>
            </div>
        `;
        kingdomCardsContainer.insertAdjacentHTML('beforeend', cardHtml);
    }

    // Add event listeners to the newly created kingdom cards
    kingdomCardsContainer.querySelectorAll('.kingdom-card').forEach(card => {
        card.addEventListener('click', (event) => {
            const kingdomId = event.currentTarget.dataset.kingdomId;
            renderKingdomContent(kingdomId);
        });
        card.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                renderKingdomContent(card.dataset.kingdomId);
            }
        });
    });
}

// Function to render specific kingdom content
function renderKingdomContent(kingdomId) {
    const kingdomData = window.currentLessonData.content.kingdoms[kingdomId];
    if (!kingdomData) {
        console.error("Kingdom data not found for:", kingdomId);
        showMessageBox("ข้อผิดพลาด", "ไม่พบเนื้อหาอาณาจักรนี้");
        return;
    }

    document.getElementById('kingdomContentTitle').textContent = kingdomData.name;
    const lessonContentDiv = document.getElementById('lessonContent');
    // Load text content (แปลง **ตัวหนา** ในข้อมูลบทเรียนให้แสดงเป็นตัวหนาจริง)
    lessonContentDiv.innerHTML = kingdomData.text.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');

    renderMaterials(lessonContentDiv, kingdomData);
    if (kingdomData.videoUrl) {
        const videoHtml = `
            <div class="video-responsive mt-6">
                <iframe src="${kingdomData.videoUrl}?autoplay=0&controls=1&modestbranding=1&rel=0" 
                        title="วิดีโอบทเรียน ${kingdomData.name}" frameborder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
            </div>
        `;
        lessonContentDiv.insertAdjacentHTML('beforeend', videoHtml);
    }

    showSection('contentSection'); // Show the content section with kingdom data
}


// Function to fetch and display user scores
async function displayScoreSummary() {
    if (!currentUserId) {
        console.error("User not logged in. Cannot fetch scores.");
        return;
    }
    const scoreDocRef = doc(db, `artifacts/${appId}/users/${currentUserId}/lesson_scores`, currentLessonId);
    try {
        const docSnap = await getDoc(scoreDocRef);
        const deltaEl = document.getElementById('scoreDelta');
        if (deltaEl) deltaEl.textContent = '';
        if (docSnap.exists()) {
            const scores = docSnap.data();
            const preTotal = window.currentLessonData?.preTest?.length;
            const postTotal = window.currentLessonData?.postTest?.length;
            const pre = scores.preScore || 0;
            const post = scores.postScore || 0;
            document.getElementById('preScoreSummary').textContent = preTotal ? `${pre} / ${preTotal}` : `${pre} คะแนน`;
            document.getElementById('postScoreSummary').textContent = postTotal ? `${post} / ${postTotal}` : `${post} คะแนน`;

            for (const [type, total] of [['pre', preTotal], ['post', postTotal]]) {
                const bar = document.getElementById(type + 'Bar');
                const value = scores[type + 'Score'];
                bar.hidden = !total || value === undefined;
                if (value === undefined) document.getElementById(type + 'ScoreSummary').textContent = 'ยังไม่มีคะแนน';
                else if (total) {
                    bar.max = total;
                    bar.value = value;
                }
            }
            // แสดงพัฒนาการ (เทียบเป็นเปอร์เซ็นต์ เพราะจำนวนข้อก่อน/หลังเรียนอาจไม่เท่ากัน)
            if (deltaEl && scores.preScore !== undefined && scores.postScore !== undefined && preTotal && postTotal) {
                const diff = Math.round((post / postTotal - pre / preTotal) * 100);
                if (diff > 0) {
                    deltaEl.textContent = `🎉 ตอบถูกเพิ่มขึ้นจาก ${Math.round(pre / preTotal * 100)}% เป็น ${Math.round(post / postTotal * 100)}%`;
                    deltaEl.className = 'text-center font-semibold mt-4 text-green-700';
                } else if (diff === 0) {
                    deltaEl.textContent = post === postTotal ? 'ตอบถูกทุกข้อทั้งสองครั้ง เก่งมาก!' : 'คะแนนเท่าเดิม ลองทบทวนข้อที่พลาดอีกครั้งนะ';
                    deltaEl.className = 'text-center font-semibold mt-4 text-slate-600';
                } else {
                    deltaEl.textContent = 'ลองกลับไปทบทวนเนื้อหาอีกครั้ง แล้วทำใหม่นะ 💪';
                    deltaEl.className = 'text-center font-semibold mt-4 text-amber-700';
                }
            }
        } else {
            document.getElementById('preScoreSummary').textContent = 'ยังไม่มีคะแนน';
            document.getElementById('postScoreSummary').textContent = 'ยังไม่มีคะแนน';
        }
    } catch (error) {
        console.error("ข้อผิดพลาดในการดึงข้อมูลสรุปคะแนน:", error.message);
        showMessageBox("ข้อผิดพลาด", "ไม่สามารถดึงข้อมูลคะแนนได้: " + error.message);
    }
}


// --- Main Logic on Page Load ---
document.addEventListener('DOMContentLoaded', () => {
    console.log("DOMContentLoaded fired."); // Debugging line

    // Get lesson ID from URL query parameter
    const urlParams = new URLSearchParams(window.location.search);
    currentLessonId = urlParams.get('id');

    console.log("Current lesson ID from URL:", currentLessonId); // Debugging line

    // Get DOM elements for navigation
    const backToHomeBtn = document.getElementById('backToHomeBtn');
    const submitPreTestBtn = document.getElementById('submitPreTestBtn');
    const continueToContentBtn = document.getElementById('continueToContentBtn'); // This button now leads to kingdom selection
    const startTaxonomyLessonBtn = document.getElementById('startTaxonomyLessonBtn'); // New button for Taxonomy Intro
    const backFromTaxonomyIntroToPreTestBtn = document.getElementById('backFromTaxonomyIntroToPreTestBtn'); // New button to go from taxonomy intro back to pre-test
    const backFromKingdomSelectionToTaxonomyIntroBtn = document.getElementById('backFromKingdomSelectionToTaxonomyIntroBtn'); // New button to go from kingdom selection back to taxonomy intro
    const backToKingdomSelectionBtn = document.getElementById('backToKingdomSelectionBtn'); // Static button to go from specific kingdom content back to kingdom selection
    const finishContentBtn = document.getElementById('finishContentBtn'); // This button now leads to post-test from specific kingdom content
    const submitPostTestBtn = document.getElementById('submitPostTestBtn');
    const viewScoresBtn = document.getElementById('viewScoresBtn');
    const returnToHomeFromSummaryBtn = document.getElementById('returnToHomeFromSummaryBtn');


    if (!currentLessonId || !lessonsData[currentLessonId]) {
        console.error("Lesson data lookup failed:", currentLessonId, lessonsData[currentLessonId]); // Debugging line
        showMessageBox("ข้อผิดพลาด", "บทเรียนนี้ยังไม่ถูกเพิ่มเข้ามา โปรดรอการพัฒนา!", () => {
            window.location.href = "home.html"; // Redirect back if lesson not found
        });
        return;
    }

    // Assign to window.currentLessonData
    window.currentLessonData = lessonsData[currentLessonId];
    document.getElementById('lessonTitle').textContent = window.currentLessonData.title;

    // Handle authentication state first
    onAuthStateChanged(auth, async (user) => { // Make async to await profile fetch
        if (user) {
            currentUserId = user.uid;
            console.log("ผู้ใช้เข้าสู่ระบบในหน้าบทเรียน:", currentUserId);
            // Fetch current user profile after authentication to populate currentUserProfile
            const userProfileRef = doc(db, `artifacts/${appId}/users/${currentUserId}/profiles`, "userProfile");
            try {
                const userProfileSnap = await getDoc(userProfileRef);
                if (userProfileSnap.exists()) {
                    currentUserProfile = userProfileSnap.data();
                } else {
                    currentUserProfile = {
                        fullName: user.displayName || '',
                        class: '',
                        studentId: null
                    };
                }
                console.log("Loaded current user profile on auth state change:", currentUserProfile);
            } catch (error) {
                console.error("Error loading user profile on auth state change:", error);
                currentUserProfile = {
                    fullName: user.displayName || '',
                    class: '',
                    studentId: null
                };
            }
            await loadLesson(currentLessonId); // Load lesson state after currentUserId and profile are set
        } else {
            currentUserId = null;
            currentUserProfile = {}; // Clear profile if no user
            console.log("ผู้ใช้ออกจากระบบในหน้าบทเรียน คุณสมบัติบางอย่างอาจถูกจำกัด");
            loadLesson(currentLessonId); // Still load the content, but without user-specific data
        }
    });

    // Event Listeners for navigation and tests
    if (backToHomeBtn) {
        backToHomeBtn.addEventListener('click', () => {
            window.location.href = "home.html";
        });
    }

    if (submitPreTestBtn) {
        submitPreTestBtn.addEventListener('click', async () => {
            if (!auth.currentUser) {
                showMessageBox("เข้าสู่ระบบ", "กรุณาเข้าสู่ระบบก่อนทำแบบทดสอบ");
                return;
            }
            // Validate if all questions are answered for pre-test
            const { score, answers } = checkAnswers(window.currentLessonData.preTest, 'preTestQuestions', 'preTestResult', 'pre');
            if (score === -1) return; // If not all answered, stop here

            preTestScore = score;
            userPreTestAnswers = answers; // Store answers for review

            await saveScore(currentLessonId, 'pre', preTestScore, userPreTestAnswers); // Pass answers
            showMessageBox("ผลคะแนนก่อนเรียน", `คุณทำได้ ${preTestScore} คะแนน`, () => {
                // After closing message box, show kingdom selection for taxonomy, otherwise show general content
                if (currentLessonId === 'taxonomy') {
                    showTaxonomyOverview();
                } else {
                    showSection('contentSection');
                    // For non-taxonomy lessons, this means just showing their single content block
                    renderLessonContent(); 
                }
                if (submitPreTestBtn) submitPreTestBtn.disabled = true; // Disable submit button
            });
            
        });
    }

    // This button (Continue to Content) now only functions for all lessons to proceed to content/kingdom selection.
    if (continueToContentBtn) {
        continueToContentBtn.addEventListener('click', () => {
            if (currentLessonId === 'taxonomy') {
                showTaxonomyOverview();
            } else {
                showSection('contentSection');
                renderLessonContent();
            }
        });
    }

    // New button for Taxonomy lesson to proceed from general intro to kingdom selection
    if (startTaxonomyLessonBtn) { // Listener always attached, check lessonId inside
        startTaxonomyLessonBtn.addEventListener('click', () => {
            if (currentLessonId === 'taxonomy') {
                showSection('kingdomSelectionSection');
                renderKingdomSelection();
            }
        });
    }
    
    const backToPreTestFromTaxonomyIntroBtn = document.getElementById('backToPreTestFromTaxonomyIntroBtn');
    if (backToPreTestFromTaxonomyIntroBtn) {
        backToPreTestFromTaxonomyIntroBtn.addEventListener('click', () => {
            showSection('preTestSection');
            renderQuestions(window.currentLessonData.preTest, 'preTestQuestions', 'pre', true, userPreTestAnswers);
            if (submitPreTestBtn) submitPreTestBtn.disabled = true;
            if (continueToContentBtn) continueToContentBtn.classList.remove('hidden');
        });
    }

    backFromKingdomSelectionToTaxonomyIntroBtn?.addEventListener('click', showTaxonomyOverview);


    if (backToKingdomSelectionBtn) {
        backToKingdomSelectionBtn.addEventListener('click', () => {
            showSection('kingdomSelectionSection');
            renderKingdomSelection(); // Re-render the kingdom selection cards
        });
    }

    if (finishContentBtn) {
        finishContentBtn.addEventListener('click', () => {
            showSection('postTestSection');
            // Render post-test questions fresh for new attempt
            renderQuestions(window.currentLessonData.postTest, 'postTestQuestions', 'post');
            // Make sure submit button is enabled for a new attempt
            if (submitPostTestBtn) submitPostTestBtn.disabled = false;
        });
    }

    if (submitPostTestBtn) {
        submitPostTestBtn.addEventListener('click', async () => {
            if (!auth.currentUser) {
                showMessageBox("เข้าสู่ระบบ", "กรุณาเข้าสู่ระบบก่อนทำแบบทดสอบ");
                return;
            }
            // Validate if all questions are answered for post-test
            const { score, answers } = checkAnswers(window.currentLessonData.postTest, 'postTestQuestions', 'postTestResult', 'post');
            if (score === -1) return; // If not all answered, stop here

            postTestScore = score;
            userPostTestAnswers = answers; // Store answers for review
            
            await saveScore(currentLessonId, 'post', postTestScore, userPostTestAnswers); // Pass answers
            showMessageBox("ผลคะแนนหลังเรียน", `คุณทำได้ ${postTestScore} คะแนน`, () => {
                if (viewScoresBtn) viewScoresBtn.classList.remove('hidden');
                updateTestTrack(document.getElementById('postTestQuestions'));
            });
            if (submitPostTestBtn) submitPostTestBtn.disabled = true; // Disable submit button
        });
    }

    if (viewScoresBtn) {
        viewScoresBtn.addEventListener('click', async () => {
            showSection('scoreSummarySection');
            await displayScoreSummary();
        });
    }

    if (returnToHomeFromSummaryBtn) {
        returnToHomeFromSummaryBtn.addEventListener('click', () => {
            window.location.href = "home.html";
        });
    }
});
    

// Function to render lesson content (text, video, slides) - for non-taxonomy lessons
function renderLessonContent() {
    const lessonContentDiv = document.getElementById('lessonContent');
    lessonContentDiv.innerHTML = ''; // Clear previous content

    // Add text content
    if (window.currentLessonData.content.text) {
        lessonContentDiv.insertAdjacentHTML('beforeend', window.currentLessonData.content.text);
    }

    // Add video if available
    if (window.currentLessonData.content.videoUrl) {
        const videoHtml = `
            <div class="video-responsive mt-6">
                <iframe src="${window.currentLessonData.content.videoUrl}?autoplay=0&controls=1&modestbranding=1&rel=0" 
                        title="วิดีโอบทเรียน" frameborder="0" 
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>
            </div>
        `;
        lessonContentDiv.insertAdjacentHTML('beforeend', videoHtml);
    }

    renderMaterials(lessonContentDiv, window.currentLessonData.content);
}
