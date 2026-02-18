const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");
const img = new Image();

let origSrc = null;

// roll logic
const roll = 46;
const step = roll % 2 === 0 ? 2 : 3;

// sliders
const sliders = ["bright","sat","gray","inv","sep","blur","rot"];
sliders.forEach(id => document.getElementById(id).step = step);

// state
let state = {
    bright: 100,
    sat: 100,
    gray: 0,
    inv: 0,
    sep: 0,
    blur: 0,
    rot: 0,
    flipH: 1,
    flipV: 1
};

// history
let history = [];
let curIndex = -1;

// upload
document.getElementById("imgUp").addEventListener("change", e => {
    const reader = new FileReader();
    reader.onload = evt => {
        img.onload = () => {
            canvas.width = img.width;
            canvas.height = img.height;
            origSrc = img.src;
            draw();
            saveState("orig");
        }
        img.src = evt.target.result;
    }
    reader.readAsDataURL(e.target.files[0]);
});

// draw
function draw() {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.save();
    ctx.translate(canvas.width/2, canvas.height/2);
    ctx.scale(state.flipH, state.flipV);
    ctx.rotate(state.rot * Math.PI/180);
    ctx.filter = `
        brightness(${state.bright}%)
        saturate(${state.sat}%)
        grayscale(${state.gray}%)
        invert(${state.inv}%)
        sepia(${state.sep}%)
        blur(${state.blur}px)
    `;
    ctx.drawImage(img, -img.width/2, -img.height/2);
    ctx.restore();
}

// update display
function updateDisplay() {
    sliders.forEach(id => {
        document.getElementById(id + "Val").textContent = state[id];
    });
}

// slider events
sliders.forEach(id => {
    const s = document.getElementById(id);
    s.addEventListener("input", function() {
        state[id] = parseInt(this.value);
        updateDisplay();
        draw();
    });
    s.addEventListener("change", function() {
        saveState(`${id}:${state[id]}`);
    });
});

// rotate/flip
function rotateLeft() { state.rot -= 90; draw(); saveState("rotL"); }
function rotateRight() { state.rot += 90; draw(); saveState("rotR"); }
function flipH() { state.flipH*=-1; draw(); saveState("flipH"); }
function flipV() { state.flipV*=-1; draw(); saveState("flipV"); }

// reset
function resetImage() {
    state = { bright:100, sat:100, gray:0, inv:0, sep:0, blur:0, rot:0, flipH:1, flipV:1 };
    sliders.forEach(id => document.getElementById(id).value = state[id]);
    updateDisplay();
    draw();
    saveState("reset");
}

// save img
function saveImage() {
    const link = document.createElement("a");
    link.download = "edited.png";
    link.href = canvas.toDataURL();
    link.click();
}

// history
function saveState(act) {
    history = history.slice(0, curIndex+1);
    history.push(JSON.parse(JSON.stringify(state)));
    history[history.length-1].action = act;
    curIndex++;
    updateHistory();
}

function updateHistory() {
    const list = document.getElementById("historyList");
    list.innerHTML = "";
    history.forEach((item,i)=>{
        const li = document.createElement("li");
        li.textContent = item.action;
        if(i===curIndex) li.classList.add("active");
        li.onclick = ()=>{ curIndex=i; restore(); }
        list.appendChild(li);
    });
    document.getElementById("undoBtn").disabled = curIndex<=0;
    document.getElementById("redoBtn").disabled = curIndex>=history.length-1;
}

function restore() {
    state = JSON.parse(JSON.stringify(history[curIndex]));
    sliders.forEach(id => document.getElementById(id).value = state[id]);
    updateDisplay();
    draw();
    updateHistory();
}

function undo() { 
    if(curIndex>0){ 
        curIndex--; restore(); 
    } 
}
function redo() { 
    if(curIndex<history.length-1){ 
        curIndex++; restore(); 
    } 
}
