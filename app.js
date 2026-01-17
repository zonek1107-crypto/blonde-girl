/* ===== MODE & PERSONALITY ===== */
let mode = localStorage.getItem("baldMode") || "fun";

const personalities = {
  fun:{
    prefix:["555","ฮ่าๆ","เอาจริงนะ"],
    suffix:["😂","นะ","555+"],
    style:t=>t
  },
  serious:{
    prefix:["ในเชิงวิเคราะห์","โดยเหตุผล"],
    suffix:["ลองคิดดู"],
    style:t=>t.replace(/555|😂/g,"")
  },
  ritual:{
    prefix:["🕯️ พิธีเริ่ม","🔔 จิตตั้งมั่น"],
    suffix:["ขอให้สำเร็จ"],
    style:t=>"「"+t+"」"
  },
  oracle:{
    prefix:["🔮 ดวงบอกว่า"],
    suffix:["จงพิจารณา"],
    style:t=>t
  }
};

function applyPersonality(ans){
  const p = personalities[mode];
  return [
    rand(p.prefix),
    p.style(ans),
    rand(p.suffix)
  ].join(" ");
}

/* ===== KB ===== */
let kbIndex = JSON.parse(localStorage.getItem("kbIndex")) || {};
let history = JSON.parse(localStorage.getItem("baldChat")||"[]");

const chatBox = document.getElementById("chatBox");
const matchScore = document.getElementById("matchScore");

history.forEach(m=>addMsg(m.text,m.type,false));

function tokenize(t){
  return t.toLowerCase()
    .replace(/[^\u0E00-\u0E7Fa-z0-9 ]/g,"")
    .split(/\s+/)
    .filter(w=>w.length>1);
}

/* ===== UI ===== */
function setMode(m){
  mode=m;
  localStorage.setItem("baldMode",m);
  addMsg("เปลี่ยนโหมดเป็น "+m,"ai");
}

function sendMsg(){
  const input=document.getElementById("userInput");
  const text=input.value.trim();
  if(!text)return;
  addMsg(text,"user");
  input.value="";
  setTimeout(()=>reply(text),300);
}

function reply(text){
  const words=tokenize(text);
  let scoreMap={}, hits=0;

  words.forEach(w=>{
    if(kbIndex[w]){
      kbIndex[w].forEach(o=>{
        scoreMap[o.ans]=(scoreMap[o.ans]||0)+o.weight;
        hits++;
      });
    }
  });

  if(hits){
    const best=Object.entries(scoreMap).sort((a,b)=>b[1]-a[1])[0];
    matchScore.textContent="🔍 พบคำตรง "+hits+" คำ";
    addMsg(applyPersonality(best[0]),"ai");
    return;
  }

  fallbackReply();
}

function fallbackReply(){
  const pool={
    fun:["ยังไม่รู้ แต่ขำไว้ก่อน","สอนเพิ่มหน่อยสิ"],
    serious:["ข้อมูลไม่พอ","ต้องมีบริบท"],
    ritual:["พลังยังไม่ตอบ","พิธียังไม่สมบูรณ์"],
    oracle:["ยังไม่ถึงเวลา","ชะตายังปิดบัง"]
  };
  addMsg(applyPersonality(rand(pool[mode])),"ai");
}

/* ===== TEACH ===== */
function teach(){
  const q=document.getElementById("teachQ").value.trim();
  const a=document.getElementById("teachA").value.trim();
  if(!q||!a)return;

  tokenize(q).forEach(w=>{
    if(!kbIndex[w]) kbIndex[w]=[];
    kbIndex[w].push({ans:a,weight:1});
  });

  localStorage.setItem("kbIndex",JSON.stringify(kbIndex));
  addMsg("น้องผมบอนด์เรียนรู้แล้ว","ai");
}

/* ===== UTILS ===== */
function addMsg(text,type,save=true){
  const d=document.createElement("div");
  d.className="msg "+type;
  d.textContent=text;
  chatBox.appendChild(d);
  chatBox.scrollTop=chatBox.scrollHeight;
  if(save){
    history.push({text,type});
    localStorage.setItem("baldChat",JSON.stringify(history));
  }
}

function rand(arr){
  return arr[Math.floor(Math.random()*arr.length)];
}
