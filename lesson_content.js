// Shared reading material only. Tests and scores stay outside the chatbot.
// IDs match the original handout/slide numbers in assets/slides.
const material = (id, title, pages, start=1) => ({id, title, pages, start});
export const course = {
  "taxonomy": { title: "อนุกรมวิธาน", content: {
      introductionText: `
          <p>สิ่งมีชีวิตที่ดูคล้ายกันอยู่กลุ่มเดียวกันเสมอไปไหม? ลองหาคำตอบจากวิดีโอทั้ง 2 ตอน</p>
      `,
      // เพิ่มลิงก์วิดีโอภาพรวมการจำแนกสิ่งมีชีวิตที่นี่
      generalVideoUrls: [
          "https://www.youtube.com/embed/sxhRXMi5cI4",
          "https://www.youtube.com/embed/Jje9_PmlcgU"
      ],
      materials: [
          material(6, 'ความหลากหลายทางชีวภาพและกำเนิดเซลล์', 47),
          material(7, 'อนุกรมวิธานและการระบุชนิด', 36),
          material(8, 'การจำแนกสิ่งมีชีวิต 5 อาณาจักรและ 3 โดเมน', 24),
          material(1, 'กำเนิดชีวิต อนุกรมวิธาน และอาณาจักรสัตว์', 61)
      ],
      generalSlideUrls: [
      {
          title: "📄 การจำแนกสิ่งมีชีวิต",
          url: "https://drive.google.com/file/d/1cSNo-u6AKY8pE0eSku7SjXlSRKTeO2gT/preview"
      },
      ],
      kingdoms: {
          "monera": {
              materials: [material(9, 'มอเนอราและโดเมนแบคทีเรีย', 58), material(2, 'แบคทีเรียและอาร์เคีย', 16)],
              name: "อาณาจักร Monera (แบคทีเรีย, อาร์เคีย)",
              icon: "assets/kingdom-monera.webp",
              text: `
                  <p><strong>อาณาจักร Monera</strong> ประกอบด้วยสิ่งมีชีวิตเซลล์เดียวขนาดเล็กมากที่เรียกว่า <strong>โปรคาริโอต (Prokaryotes)</strong> ซึ่งแตกต่างจากเซลล์ยูคาริโอตที่เราพบในพืช สัตว์ เห็ดรา และโพรทิสต์อย่างสิ้นเชิง</p>
                  <h4 class="text-lg font-semibold mt-3 mb-2 text-gray-600">ลักษณะสำคัญ:</h4>
                  <ul class="list-disc list-inside ml-4">
                      <li>**ไม่มีเยื่อหุ้มนิวเคลียส:** สารพันธุกรรม (DNA) จะลอยอยู่เป็นอิสระในไซโทพลาสซึม ไม่ได้ถูกบรรจุอยู่ในนิวเคลียสที่ชัดเจน</li>
                      <li>**ไม่มีออร์แกเนลล์ที่มีเยื่อหุ้ม:** เช่น ไมโทคอนเดรีย, คลอโรพลาสต์, ร่างแหเอนโดพลาซึม แต่มีไรโบโซมสำหรับการสังเคราะห์โปรตีน</li>
                      <li>**ผนังเซลล์:** ส่วนใหญ่มีผนังเซลล์ที่ทำจากเพปทิโดไกลแคน (Peptidoglycan) ซึ่งให้ความแข็งแรง</li>
                      <li>**การดำรงชีวิต:** มีทั้งที่สร้างอาหารเองได้ (สังเคราะห์แสงหรือสังเคราะห์เคมี) และที่ดำรงชีวิตแบบผู้ย่อยสลายหรือปรสิต</li>
                  </ul>
                  <p class="mt-4">ตัวอย่าง: แบคทีเรีย (Bacteria) เช่น E. coli, แบคทีเรียในโยเกิร์ต, ไซยาโนแบคทีเรีย (Cyanobacteria) และอาร์เคีย (Archaea)</p>
              `,
              videoUrl: "https://www.youtube.com/embed/eZTS7Qx8-lw",
              slideTitle: "📄 อาณาจักรมอเนอรา", // Updated video
              slideUrl: "https://drive.google.com/file/d/1F8lTSig_-I8jKxoWUxE9maZb8698mTiU/preview"
          },
          "protista": {
              materials: [material(10, 'อาณาจักรโพรทิสตา', 69), material(3, 'ความหลากหลายของโพรทิสต์', 14)],
              name: "อาณาจักร Protista (โพรทิสต์)",
              icon: "assets/kingdom-protista.webp",
              text: `
                  <p><strong>อาณาจักร Protista</strong> เป็นอาณาจักรที่มีความหลากหลายสูงมาก ประกอบด้วยสิ่งมีชีวิต **ยูคาริโอต (Eukaryotes)** ที่ส่วนใหญ่เป็นเซลล์เดียวหรือมีหลายเซลล์แต่โครงสร้างไม่ซับซ้อน ไม่จัดเป็นพืช สัตว์ หรือเห็ดราอย่างชัดเจน</p>
                  <h4 class="text-lg font-semibold mt-3 mb-2 text-gray-600">ลักษณะสำคัญ:</h4>
                  <ul class="list-disc list-inside ml-4">
                      <li>**เซลล์ยูคาริโอต:** มีเยื่อหุ้มนิวเคลียสและออร์แกเนลล์ที่มีเยื่อหุ้ม</li>
                      <li>**หลากหลายรูปแบบ:** มีทั้งคล้ายพืช (สาหร่าย), คล้ายสัตว์ (โปรโตซัว) และคล้ายเห็ดรา (ราเมือก)</li>
                      <li>**การเคลื่อนที่:** บางชนิดเคลื่อนที่ด้วยแฟลเจลลา (Flagella), ซิเลีย (Cilia) หรือเท้าเทียม (Pseudopods)</li>
                      <li>**การดำรงชีวิต:** มีทั้งผู้ผลิต (สังเคราะห์แสง), ผู้บริโภค และผู้ย่อยสลาย</li>
                  </ul>
                  <p class="mt-4">ตัวอย่าง: อะมีบา, พารามีเซียม, ยูกลีนา, สาหร่ายสีเขียวแกมน้ำเงิน (บางชนิด), ราเมือก</p>
              `,
              videoUrl: "https://www.youtube.com/embed/FLjeq1JpRMQ",
              slideTitle: "📄 อาณาจักรโพรทิสต้า", // Updated video
              slideUrl: "https://drive.google.com/file/d/1-H2P5zz6Qlvu3i6tIWAYtLT-q3Ry8y2D/preview"
          },
          "fungi": {
              materials: [material(11, 'อาณาจักรฟังไจ', 44), material(4, 'โครงสร้างและการสืบพันธุ์ของฟังไจ', 14)],
              name: "อาณาจักร Fungi (เห็ด รา ยีสต์)",
              icon: "assets/kingdom-fungi.webp",
              text: `
                  <p><strong>อาณาจักร Fungi (ฟังไจ)</strong> ประกอบด้วยสิ่งมีชีวิตกลุ่มเห็ด รา และยีสต์ ซึ่งเป็นสิ่งมีชีวิต **ยูคาริโอต** ที่มีลักษณะเฉพาะตัว</p>
                  <h4 class="text-lg font-semibold mt-3 mb-2 text-gray-600">ลักษณะสำคัญ:</h4>
                  <ul class="list-disc list-inside ml-4">
                      <li>**ไม่สังเคราะห์แสง:** ไม่มีคลอโรพลาสต์ จึงไม่สามารถสร้างอาหารเองได้</li>
                      <li>**การดูดซึมสารอาหาร:** ได้รับสารอาหารโดยการหลั่งเอนไซม์ออกมาย่อยสลายสารอินทรีย์ภายนอกเซลล์ แล้วดูดซึมสารอาหารที่ย่อยแล้วเข้าไป</li>
                      <li>**ผนังเซลล์:** ทำจากสารไคติน (Chitin) ซึ่งแตกต่างจากผนังเซลล์พืชที่ทำจากเซลลูโลส</li>
                      <li>**โครงสร้าง:** ส่วนใหญ่มีโครงสร้างเป็นเส้นใยเรียกว่า ไฮฟา (Hyphae) รวมกลุ่มเป็นไมซีเลียม (Mycelium) ส่วนยีสต์เป็นเซลล์เดียว</li>
                  </ul>
                  <p class="mt-4">ตัวอย่าง: เห็ดฟาง, ราขนมปัง, ยีสต์</p>
              `,
              videoUrl: "https://www.youtube.com/embed/9J26ghiAVRs",
              slideTitle: "📄 อาณาจักรฟังไจ", // Updated video
              slideUrl: "https://drive.google.com/file/d/1z1ckIL1L8LSf7eO0vGMgY5QAS26z10MJ/preview"
          },
          "plantae": {
              materials: [material(12, 'อาณาจักรพืช', 117), material(5, 'การจำแนกและวัฏจักรชีวิตของพืช', 31)],
              name: "อาณาจักร Plantae (พืช)",
              icon: "assets/kingdom-plantae.webp",
              text: `
                  <p><strong>อาณาจักร Plantae (พืช)</strong> ประกอบด้วยสิ่งมีชีวิต **ยูคาริโอต** ที่มีความสามารถในการสร้างอาหารเองด้วยกระบวนการสังเคราะห์แสง</p>
                  <h4 class="text-lg font-semibold mt-3 mb-2 text-gray-600">ลักษณะสำคัญ:</h4>
                  <ul class="list-disc list-inside ml-4">
                      <li>**สังเคราะห์แสง:** มีคลอโรพลาสต์ภายในเซลล์ ซึ่งมีคลอโรฟิลล์สำหรับจับแสงและเปลี่ยนพลังงานแสงเป็นพลังงานเคมี</li>
                      <li>**ผนังเซลล์:** ทำจากเซลลูโลส (Cellulose) ซึ่งให้ความแข็งแรงและโครงสร้างที่แน่นอน</li>
                      <li>**ผู้ผลิต:** เป็นสิ่งมีชีวิตที่สำคัญที่สุดในระบบนิเวศ เนื่องจากเป็นผู้ผลิตอาหารและออกซิเจน</li>
                      <li>**การดำรงชีวิต:** ส่วนใหญ่ดำรงชีวิตอยู่กับที่ ไม่เคลื่อนที่อิสระเหมือนสัตว์</li>
                  </ul>
                  <p class="mt-4">ตัวอย่าง: มอส, เฟิร์น, สน, พืชดอก, พืชใบเลี้ยงเดี่ยว, พืชใบเลี้ยงคู่</p>
              `,
              videoUrl: "https://www.youtube.com/embed/XccrbDIelic",
              slideTitle: "📄 อาณาจักรพืช", // Updated video
              slideUrl: "https://drive.google.com/file/d/1No5FO9cM87PyhKL2KBMXX5R_1_nz9XIG/preview"
          },
          "animalia": {
              materials: [
                  material(13, 'ตอน 1 · เกณฑ์จำแนกสัตว์ ฟองน้ำ ไนดาเรีย และหนอนตัวแบน', 75),
                  material(14, 'ตอน 2 · มอลลัสกา หนอนปล้อง และหนอนตัวกลม', 48),
                  material(15, 'ตอน 3 · สัตว์ขาข้อและเอไคโนเดิร์ม', 85),
                  material(16, 'ตอน 4 · คอร์เดตและสัตว์มีกระดูกสันหลัง', 93),
                  material(1, 'อาณาจักรสัตว์และการจำแนกไฟลัม', 61, 12)
              ],
              name: "อาณาจักร Animalia (สัตว์)",
              icon: "assets/kingdom-animalia.webp",
              text: `
                  <p><strong>อาณาจักร Animalia (สัตว์)</strong> ประกอบด้วยสิ่งมีชีวิต **ยูคาริโอต** ที่มีความหลากหลายสูงและมีลักษณะเฉพาะตัว</p>
                  <h4 class="text-lg font-semibold mt-3 mb-2 text-gray-600">ลักษณะสำคัญ:</h4>
                  <ul class="list-disc list-inside ml-4">
                      <li>**ผู้บริโภค:** ไม่สามารถสร้างอาหารเองได้ ต้องได้รับสารอาหารจากการกินสิ่งมีชีวิตอื่น</li>
                      <li>**ไม่มีผนังเซลล์:** เซลล์สัตว์ไม่มีผนังเซลล์ ทำให้เซลล์มีความยืดหยุ่นและสามารถเปลี่ยนแปลงรูปร่างได้</li>
                      <li>**เคลื่อนที่ได้:** ส่วนใหญ่สามารถเคลื่อนที่ได้อิสระเพื่อหาอาหาร หลบหนีศัตรู หรือหาคู่</li>
                      <li>**ระบบประสาทและกล้ามเนื้อ:** มีการพัฒนาระบบประสาทและกล้ามเนื้อเพื่อการตอบสนองต่อสิ่งเร้าและการเคลื่อนไหว</li>
                  </ul>
                  <p class="mt-4">ตัวอย่าง: ฟองน้ำ, หนอนตัวแบน, แมลง, ปลา, สัตว์เลื้อยคลาน, นก, สัตว์เลี้ยงลูกด้วยนม (รวมถึงมนุษย์)</p>
              `,
              videoUrl: "https://www.youtube.com/embed/fweFvmVrVk0", // Updated video
slideUrls: [
  {
    title: "1.อาณาจักรสัตว์1",
    url: "https://drive.google.com/file/d/1Dkf6u6B6vdttgtsH_g8rZ9Qt6771aSAr/preview"
  },
  {
    title: "2.อาณาจักรสัตว์2",
    url: "https://drive.google.com/file/d/1Fh1XsXDxUI-Oje3HmHV8lyJfaBnm7pEx/preview"
  },
  {
    title: "3.อาณาจักรสัตว์3",
    url: "https://drive.google.com/file/d/17NDXXSCuZ2e3xnNIsCf7qHYS9PnTa_1D/preview"
  },
  {
    title: "4.อาณาจักรสัตว์4",
    url: "https://drive.google.com/file/d/17Tb0fHKxt__EvVXnSE9tIuBD0YpuvN2U/preview"
  }
]

          }
      }
  } },
  "endocrine-system": { title: "ระบบต่อมไร้ท่อ", content: {
      text: `
          <p><strong>ระบบต่อมไร้ท่อ (Endocrine System)</strong> คือ ระบบที่ควบคุมการทำงานของร่างกายผ่านการหลั่งสารเคมีที่เรียกว่า <strong>ฮอร์โมน (Hormone)</strong> ฮอร์โมนจะถูกผลิตจากต่อมไร้ท่อ (Endocrine Glands) และถูกส่งผ่านกระแสเลือดไปยังอวัยวะเป้าหมายทั่วร่างกาย</p>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">ต่อมไร้ท่อที่สำคัญ</h3>
          <ul class="list-disc list-inside ml-4">
              <li><strong>ต่อมใต้สมอง (Pituitary Gland):</strong> ถือเป็นต่อมหลักที่ควบคุมการทำงานของต่อมไร้ท่ออื่นๆ</li>
              <li><strong>ต่อมไทรอยด์ (Thyroid Gland):):</strong> ผลิตไทรอยด์ฮอร์โมนควบคุมเมตาบอลิซึม</li>
              <li><strong>ต่อมหมวกไต (Adrenal Gland):</strong> ผลิตอะดรีนาลีน (Adrenaline) และคอร์ติซอล (Cortisol)</li>
              <li><strong>ตับอ่อน (Pancreas):):</strong> ผลิตอินซูลิน (Insulin) และกลูคากอน (Glucagon) ควบคุมระดับน้ำตาลในเลือด</li>
              <li><strong>รังไข่ (Ovaries) / อัณฑะ (Testes):):</strong> ผลิตฮอร์โมนเพศ</li>
          </ul>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">บทบาทของฮอร์โมน</h3>
          <p>ฮอร์โมนมีบทบาทสำคัญในกระบวนการต่างๆ ของร่างกาย เช่น การเจริญเติบโต, เมตาบอลิซึม, การสืบพันธุ์, และการตอบสนองต่อความเครียด</p>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">วิดีโอประกอบการเรียนรู้</h3>
      `,
      videoUrl: "https://www.youtube.com/embed/tM6LzP6e9zE"
  } },
  "genetics": { title: "พันธุศาสตร์", content: {
      materials: [material(6, 'ความหลากหลายทางพันธุกรรม', 47, 8)],
      text: `
          <p><strong>พันธุศาสตร์ (Genetics)</strong> คือ การศึกษาเกี่ยวกับพันธุกรรม, ความแปรผันของสิ่งมีชีวิต, และการถ่ายทอดลักษณะทางพันธุกรรมจากรุ่นสู่รุ่น</p>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">DNA และยีน</h3>
          <ul class="list-disc list-inside ml-4">
              <li><strong>DNA (Deoxyribonucleic Acid):</strong> เป็นสารพันธุกรรมที่เก็บข้อมูลทางพันธุกรรมของสิ่งมีชีวิต มีโครงสร้างเป็นเกลียวคู่ (Double Helix)</li>
              <li><strong>ยีน (Gene):):</strong> คือส่วนหนึ่งของ DNA ที่ทำหน้าที่กำหนดลักษณะทางพันธุกรรมต่างๆ เช่น สีตา, หมู่เลือด</li>
          </ul>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">การถ่ายทอดลักษณะทางพันธุกรรม</h3>
          <p>ลักษณะทางพันธุกรรมจะถูกถ่ายทอดผ่านการรวมตัวของยีนจากพ่อและแม่ การแสดงออกของยีนสามารถเป็นแบบเด่น (Dominant) หรือด้อย (Recessive) ได้</p>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">วิดีโอประกอบการเรียนรู้</h3>
      `,
      videoUrl: "https://www.youtube.com/embed/zwibgN11_t8"
  } },
  "ecology": { title: "นิเวศวิทยา", content: {
      materials: [material(6, 'ความหลากหลายของระบบนิเวศ', 47, 15)],
      text: `
          <p><strong>นิเวศวิทยา (Ecology)</strong> คือ การศึกษาความสัมพันธ์ระหว่างสิ่งมีชีวิตกับสิ่งแวดล้อม ทั้งสิ่งมีชีวิตด้วยกันเองและสิ่งไม่มีชีวิต</p>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">องค์ประกอบของระบบนิเวศ</h3>
          <ul class="list-disc list-inside ml-4">
              <li><strong>องค์ประกอบทางชีวภาพ (Biotic Components):</strong> สิ่งมีชีวิตทั้งหมด เช่น ผู้ผลิต (พืช), ผู้บริโภค (สัตว์), ผู้ย่อยสลาย (แบคทีเรีย, เห็ดรา)</li>
              <li><strong>องค์ประกอบทางกายภาพ (Abiotic Components):</strong> สิ่งไม่มีชีวิต เช่น แสง, น้ำ, อุณหภูมิ, ดิน, อากาศ</li>
          </ul>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">ความสัมพันธ์ในระบบนิเวศ</h3>
          <ul class="list-disc list-inside ml-4">
              <li><strong>ห่วงโซ่อาหาร (Food Chain):):</strong> การถ่ายทอดพลังงานจากผู้ผลิตไปยังผู้บริโภคลำดับต่างๆ</li>
              <li><strong>ใยอาหาร (Food Web):หรือเครือข่ายอาหาร:</strong> ความสัมพันธ์ที่ซับซ้อนของห่วงโซ่อาหารหลายๆ ห่วงโซ่</li>
          </ul>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">วิดีโอประกอบการเรียนรู้</h3>
      `,
      videoUrl: "https://www.youtube.com/embed/dBJtFhC7hX0"
  } },
  "cell-biology": { title: "ชีววิทยาของเซลล์", content: {
      materials: [material(6, 'การกำเนิดเซลล์เริ่มแรก', 47, 26)],
      text: `
          <p><strong>ชีววิทยาของเซลล์ (Cell Biology)</strong> คือ การศึกษาโครงสร้าง, การทำงาน, และพฤติกรรมของเซลล์</p>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">ประเภทของเซลล์</h3>
          <ul class="list-disc list-inside ml-4">
              <li><strong>เซลล์โปรคาริโอต (Prokaryotic Cells):</strong> ไม่มีเยื่อหุ้มนิวเคลียสและออร์แกเนลล์ที่มีเยื่อหุ้ม พบในแบคทีเรีย, อาร์เคีย</li>
              <li><strong>เซลล์ยูคาริโอต (Eukaryotic Cells):</strong> มีเยื่อหุ้มนิวเคลียสและออร์แกเนลล์ที่มีเยื่อหุ้ม พบในพืช, สัตว์, เห็ดรา, โพรติสต์</li>
          </ul>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">ออร์แกเนลล์ที่สำคัญ</h3>
          <ul class="list-disc list-inside ml-4">
              <li><strong>นิวเคลียส (Nucleus):</strong> ควบคุมการทำงานของเซลล์และเก็บสารพันธุกรรม</li>
              <li><strong>ไมโทคอนเดรีย (Mitochondria):</strong> สร้างพลังงานให้เซลล์ (โรงไฟฟ้าของเซลล์)</li>
              <li><strong>คลอโรพลาสต์ (Chloroplast - ในพืช):):</strong> สังเคราะห์แสง</li>
              <li><strong>ไรโบโซม (Ribosome):</strong> สังเคราะห์โปรตีน</li>
              <li><strong>เยื่อหุ้มเซลล์ (Cell Membrane):):</strong> ควบคุมการเข้าออกของสาร</li>
          </ul>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">วิดีโอประกอบการเรียนรู้</h3>
      `,
      videoUrl: "https://www.youtube.com/embed/Lf25lX_4XJ4"
  } },
  "human-anatomy": { title: "กายวิภาคศาสตร์มนุษย์", content: {
      text: `
          <p><strong>กายวิภาคศาสตร์มนุษย์ (Human Anatomy)</strong> คือ การศึกษาโครงสร้างของร่างกายมนุษย์ในระดับมหัพภาคและจุลภาค</p>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">ระบบอวัยวะที่สำคัญ</h3>
          <ul class="list-disc list-inside ml-4">
              <li><strong>ระบบโครงกระดูก (Skeletal System):</strong> ค้ำจุนร่างกาย, ป้องกันอวัยวะภายใน</li>
              <li><strong>ระบบกล้ามเนื้อ (Muscular System):</strong> การเคลื่อนไหว</li>
              <li><strong>ระบบประสาท (Nervous System):</strong> ควบคุมและประสานงานการทำงานของร่างกาย</li>
              <li><strong>ระบบไหลเวียนโลหิต (Cardiovascular System):</strong> ขนส่งเลือด, ออกซิเจน, สารอาหาร</li>
              <li><strong>ระบบหายใจ (Respiratory System):):</strong> แลกเปลี่ยนก๊าซ</li>
              <li><strong>ระบบย่อยอาหาร (Digestive System):):</strong> ย่อยอาหารและดูดซึมสารอาหาร</li>
              <li><strong>ระบบขับถ่ายปัสสาวะ (Urinary System):</strong> กำจัดของเสียจากเลือด</li>
              <li><strong>ระบบต่อมไร้ท่อ (Endocrine System):):</strong> ควบคุมการทำงานผ่านฮอร์โมน</li>
              <li><strong>ระบบสืบพันธุ์ (Reproductive System):</strong> การสืบพันธุ์</li>
          </ul>
          <h3 class="text-xl font-semibold mt-4 mb-2 text-gray-700">วิดีโอประกอบการเรียนรู้</h3>
      `,
      videoUrl: "https://www.youtube.com/embed/v9S5XgP5-48"
  } }
};
