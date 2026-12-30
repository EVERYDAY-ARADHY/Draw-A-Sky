 const swtchClrs = [
    "#f4e7d5", "#ffe400", "#ff7100", "#ef130b", "#d37caa", "#a300ba", "#00b2ff","#00cc00","#a0522d",  "#98a0ae"];


 const drawCanvs = document.getElementById("draw-canvs");
 const ctx = drawCanvs.getContext("2d", { willReadFrequently: true  });



 const skyBgSel = document.getElementById("sky-bg");
 const curClrSwch = document.getElementById("cur-clr-swch");
 const clrList = document.getElementById("clr-list");



 const brCrayon = document.getElementById("br-crayon");
 const brPencil = document.getElementById("br-pencil");
 const brEraser = document.getElementById("br-eraser");
 const brChalk = document.getElementById("br-chalk");
 const sxDots = document.getElementById(".sz-dot");
 const btnUndo = document.getElementById("btn-undo");
 const btnClr = document.getElementById("btn-clr");






 const colRng = document.getElementById("col-rng");
 const colNum = document.getElementById("col-num");
 const chrStyle = document.getElementById("chr-style");
 const ascMirror = document.getElementById("asc-mirror");
 const stsLbl = document.getElementById("sts-lbl");




 const btnCpy = document.getElementById("btn-copy");
 const btnSvg = document.getElementById("btn-svg");

 let curBg= skyBgSel.value;
 let curClr = swtchClrs[0];
 let actvBrsh= "crayon";
 let  brshSz = 12;
 let isDrwing = false;
 let prevPt=null;
 const histStack = [];




 let lastestAsc= "";

 function clrSky(save=false){if (save) pushHist(); 
ctx.fillStyle = curBg;
ctx.fillRect(0, 0, drawCanvs.width, drawCanvs.height);
updAscii();
 }





 function pushHist(){if (histStack.length >= 25) 
histStack.shift();
histStack.push(ctx.getImageData(0, 0, drawCanvs.width, drawCanvs.height));
updUndoBtn();
 }

    function doUndo(){
        if (histStack.length) return;
        ctx.putImageData(histStack.pop(), 0, 0);
        usdAscii();
    }






    clrSky(false);


    skyBgSel.addEventListener("change", () => {
        pushHist();
        const snap = ctx.getImageData(0, 0, drawCanvs.width, drawCanvs.height);
        const oldBg = curBg;
        curBg = skyBgSel.value;


        const d =  snap.data;
        const oRgb = hexToRgb(oldBg);
        const nRgb = hexToRgb(curBg);


        for (let i=0; i<d.length; i+=4 ){
            if(
                Math.abs(d[i]-oRgb[0]) < 12&&
                Math.abs(d[i+1] - oRgb[1] )< 12&&
                Math.abs(d[i+2] - oRgb[2] )< 12
            ){
                d[i] = nRgb[0];
                d[i+1] = nRgb[1];
                d[i+2] = nRgb[2];
            }
        }

        ctx.putImageData(snap,0,0);
        updAscii();

    });


    function hexToRgb(hx){
        const clean=hx.replace("#", "");
        return [
            parseInt(clean.slice(0,2),16),
            parseInt(clean.slice(2,4),16),
            parseInt(clean.slice(4,6),16)
        ];
    }   





    swtchClrs.forEach((h,idx)=>{
        const chip= document.createElement("button");
        chip.type = "button";
        chip.className = "clr-chip"+ (idx===0? " on": ""    );
        chip.style.backgroundColor = h;

        chip.addEventListener("click", ()=>{
            curClr = h;
            curClrSwch.style.backgroundColor = h;
           document.querySelectorAll(".clr-chip").forEach((c)=> c.classList.remove("on"));
           if (actvBrsh=== "eraser") actvBrsh = "crayon";

        });



        clrList.appendChild(chip);

    });


    curClrSwch.style.backgroundColor = curClr;






    function setBrsh(mode){


        actvBrsh = mode;
        brCrayon.classList.toggle("active", mode==="crayon");
        brPencil.classList.toggle("active", mode==="pencil");
        brEraser.classList.toggle("active", mode==="eraser");
        brChalk.classList.toggle("active", mode==="chalk");
    }



    brCrayon.addEventListener("click", ()=> setBrsh("crayon"));
    brPencil.addEventListener("click", ()=> setBrsh("pencil"));
    brEraser.addEventListener("click", ()=> setBrsh("eraser"));
    brChalk.addEventListener("click", ()=> setBrsh("chalk"));


szDots.forEach(b=>{
    b.addEventListener("click", ()=>{
        szDots.forEach(x=> x.classList.remove("active"));
        b.classList.add("active");
        brshSz = parseInt(b.dataset.sz);
    });

});




btnUndo.addEventListener("click", doUndo);
btnClr.addEventListener("click", ()=> clrSky(true));



function getPt(e){
    const r= drawCanvs.getBoundingClientRect();
    return {
        x: (e.clientX - r.left)* (drawCanvs.width / r.width),
        y: (e.clientY - r.top)* (drawCanvs.height / r.height)
    };



}
function paintSpot(x,y,clr,rad,mode){
    ctx.save



    if (mode==="pencil") {
        ctx.fillStyle = clr;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.arc(x,y,MAth.max(1.5,rad*0.35),0,Math.PI*2);
        ctx.fill();
        ctx.restore();
        return;

    }




    ctx.fillStyle = mode==="eraser"? curBg: clr;
    const mult = mode==="chalk"? 3.4: mode==="eraser"? 2.4:2.1;
    const sprd =mode  ==="chalk"? rad*1.25:rad;
    const cnt=Math.floor(rad*mult);


    for (let i=0; i<cnt; i++){
        const a = Math.random()*Math.PI*2;
        const dst = Math.sqrt(Math.random())*sprd;
        const px = x + Math.cos(a)*dst;
        const py = y + Math.sin(a)*dst;
       

        const sz=mode ==="crayon"? (Math.random()<0.65 ?2:3): (Math.random()<0.75 ?1.2:2.1);




        ctx.globalAlpha = mode==="eraser"? 0.92: (mode==="chalk"? 0.14+Math.random()*0.45:0.32+Math.random()*0.58);
    ctx.fillRect(px,py,sz,sz);
}


ctx.restore();
}



function drawSeg(p1,p2){
    const dx = p2.x - p1.x;
    const dy = p2.y - p1.y;
    const stps=Math.max(1,Math.hypot(dx,dy)/Math.max(1.5,brshSz*0.22));




    for (let i=0; i<stps; i++){
        const t = i/stps;
        paintSpot(p1.x+dx*t, p1.y+dy*t, curClr, brshSz, actvBrsh);
    }
}


drawCanvs.addEventListener("pointerdown", (e)=>{
    drawCanvs.setPointerCapture(e.pointerId);
    pushHist();
    isDrwing = true;
    prevPt = getPt(e);
    drawSeg(prevPt, prevPt);
    updAscii();
} );




drawCanvs.addEventListener("pointermove", (e)=>{
    if (!isDrwing) return;
    const p = getPt(e);
    drawSeg(prevPt, p);
    prevPt = p;
    updAscii();
});



function stopDraw(e){
    isDrwing = false;
    prevPt = null;
}


drawCanvs.addEventListener("pointerup", stopDraw);
drawCanvs.addEventListener("pointercancel", stopDraw);


function updAscii(){
    const cols = Number(colNum.value);
    colNum.textContent
    const ramp=chrStyle.value;
    const rows = Math.max(12,Math.round(drawCanvs.height/drawCanvs.width*cols*0.5));
    const px =ctx.getImageData(0,0,drawCanvs.width,drawCanvs.height).data;



    let out = "";










    
}


