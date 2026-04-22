let bells=[];
let lastRing="";
let editingIndex=null;
let ringingIndex=null;

/* ---------- SAVE MENU ---------- */

function toggleSaveMenu(){
let m=document.getElementById("saveMenu");
m.style.display = m.style.display==="flex" ? "none" : "flex";
}

function exportSchedule(){
let blob=new Blob([JSON.stringify(bells)],{type:"application/json"});
let a=document.createElement("a");
a.href=URL.createObjectURL(blob);
a.download="schedule.json";
a.click();
}

function importSchedule(e){
let file=e.target.files[0];
let reader=new FileReader();

reader.onload=function(ev){
bells=JSON.parse(ev.target.result);
sortBells();
renderSchedule();
};

reader.readAsText(file);
}

/* ---------- SORT ---------- */

function sortBells(){
bells.sort((a,b)=>{
let at=a.type==="class"?a.start:a.time;
let bt=b.type==="class"?b.start:b.time;
return at.localeCompare(bt);
});
}

/* ---------- UI ---------- */

function openMenu(){
editingIndex=null;
document.getElementById("popup").style.display="flex";
}

function closeMenu(){
document.getElementById("popup").style.display="none";
}

function updateMode(){
let mode=document.getElementById("modeSelect").value;
document.getElementById("bellMode").style.display=mode==="bell"?"block":"none";
document.getElementById("classMode").style.display=mode==="class"?"block":"none";
}

/* ---------- SAVE ---------- */

function saveBell(){

let mode=document.getElementById("modeSelect").value;
let name=document.getElementById("bellName").value;
let soundType=document.getElementById("soundType").value;

if(name==="")return;

let obj;

if(mode==="bell"){
obj={
type:"bell",
name,
time:document.getElementById("bellTime").value,
soundType
};
}else{
obj={
type:"class",
name,
start:document.getElementById("startTime").value,
end:document.getElementById("endTime").value,
soundType
};
}

if(editingIndex!==null){
bells[editingIndex]=obj;
}else{
bells.push(obj);
}

sortBells();
closeMenu();
renderSchedule();
}

/* ---------- DELETE ---------- */

function deleteBell(){
if(editingIndex===null)return;
bells.splice(editingIndex,1);
closeMenu();
renderSchedule();
}

/* ---------- RENDER ---------- */

function renderSchedule(){

sortBells();

let schedule=document.getElementById("schedule");
schedule.innerHTML="";

bells.forEach((b,i)=>{

let div=document.createElement("div");
div.className="bell";

if(b.type==="bell"){
div.innerHTML=`<span>${b.name}</span><span>${b.time}</span>`;
}else{
div.innerHTML=`<span>${b.name}</span><span>${b.start} - ${b.end}</span>`;
}

div.onclick=()=>editBell(i);
schedule.appendChild(div);
});
}

/* ---------- EDIT ---------- */

function editBell(i){

editingIndex=i;

let b=bells[i];

document.getElementById("modeSelect").value=b.type;
updateMode();

document.getElementById("bellName").value=b.name;
document.getElementById("soundType").value=b.soundType||"bell";

if(b.type==="bell"){
document.getElementById("bellTime").value=b.time;
}else{
document.getElementById("startTime").value=b.start;
document.getElementById("endTime").value=b.end;
}

document.getElementById("popup").style.display="flex";
}

/* ---------- CLOCK ---------- */

function updateClock(){

let now=new Date();

let h=String(now.getHours()).padStart(2,"0");
let m=String(now.getMinutes()).padStart(2,"0");
let s=String(now.getSeconds()).padStart(2,"0");

document.getElementById("clock").textContent=`${h}:${m}:${s}`;

let time=`${h}:${m}`;

check(time,s);
highlight(time);
}

/* ---------- EVENTS ---------- */

function check(time,second){

if(second!=="00")return;

bells.forEach((b,i)=>{

if(b.type==="bell" && b.time===time && lastRing!==time){
lastRing=time;
ring(i,b);
}

if(b.type==="class"){
if((b.start===time || b.end===time) && lastRing!==time){
lastRing=time;
ring(i,b);
}
}

});
}

/* ---------- SOUND ---------- */

function ring(i,b){

let sound =
b.soundType==="warning"
? document.getElementById("warningSound")
: document.getElementById("bellSound");

sound.currentTime=0;
sound.play();

ringingIndex=i;

setTimeout(()=>ringingIndex=null,4000);
}

/* ---------- HIGHLIGHT ---------- */

function highlight(time){

let items=document.querySelectorAll(".bell");

items.forEach(el=>{
el.classList.remove("current");
el.classList.remove("ringing");
});

bells.forEach((b,i)=>{

if(ringingIndex===i){
items[i].classList.add("ringing");
return;
}

if(b.type==="class"){
if(time>=b.start && time<b.end){
items[i].classList.add("current");
}
}

});
}

/* ---------- LOOP ---------- */

setInterval(updateClock,1000);