// AUTOMATISCH ERZEUGT aus Java (tools/J2JS.java) - nicht von Hand aendern.
import * as J from './runtime.js';
export class Logic {
static dailySeed(y,m,d){return (((y*10000)+(m*100))+d);}

constructor(){
{}
}
}
export class G2048 {
spawn(r){let e=[];for(let i=0;(i<this.n);i++){for(let j=0;(j<this.n);j++){if(((this.b[i][j]===0))){e.push([i,j]);}}}if(((e.length===0))){return;}let c=e[r.nextInt(e.length)];this.b[c[0]][c[1]]=((r.nextInt(10)===0)?4:2);}

move(dir,r){let old=G2048.copy(this.b);let os=this.score;for(let k=0;(k<this.n);k++){let line=J.arr([this.n],0);for(let i=0;(i<this.n);i++){let x=((dir===0)?i:((dir===1)?((((this.n-1)|0)-i)|0):k));let y=((dir===2)?i:((dir===3)?((((this.n-1)|0)-i)|0):k));if(((dir<2))){line[i]=this.b[x][k];}else {line[i]=this.b[k][y];}}
let m=this.merge(line);for(let i=0;(i<this.n);i++){if(((dir<2))){this.b[((dir===0)?i:((((this.n-1)|0)-i)|0))][k]=m[i];}else {this.b[k][((dir===2)?i:((((this.n-1)|0)-i)|0))]=m[i];}}
}
if((J.eq(old,this.b))){return false;}this.prev=old;this.prevScore=os;this.spawn(r);for(let row of this.b){for(let v of row){if(((v>=2048))){this.won=true;}}}return true;}

merge(line){let out=J.arr([line.length],0);let idx=0;for(let v of line){if(((v===0))){continue;}if((((idx>0)&&(out[((idx-1)|0)]===v)))){out[((idx-1)|0)]=((out[((idx-1)|0)]*(2))|0);this.score+=out[((idx-1)|0)];idx=idx;out[((idx-1)|0)]=(-out[((idx-1)|0)]);}
else {out[idx++]=v;}}
for(let i=0;(i<out.length);i++){out[i]=Math.abs(out[i]);}return out;}

undo(){if(((this.prev===null))){return false;}this.b=this.prev;this.score=this.prevScore;this.prev=null;return true;}

canUndo(){return (this.prev!==null);}

gameOver(){for(let i=0;(i<this.n);i++){for(let j=0;(j<this.n);j++){if(((this.b[i][j]===0))){return false;}if((((((i+1)|0)<this.n)&&(this.b[i][j]===this.b[((i+1)|0)][j])))){return false;}if((((((j+1)|0)<this.n)&&(this.b[i][j]===this.b[i][((j+1)|0)])))){return false;}}
}return true;}

static copy(a){let c=J.arr([a.length],null);for(let i=0;(i<a.length);i++){c[i]=a[i].slice();}return c;}

constructor(n){
this.n = 0;
this.b = null;
this.score = 0;
this.won = false;
this.prev = null;
this.prevScore = 0;
{this.n=n;this.b=J.arr([n,n],0);}
}
}
export class Mines {
place(sx,sy,r){let placed=0;while(((placed<this.mines))){let x=r.nextInt(this.w);let y=r.nextInt(this.h);if(((this.mine[y][x]||(((Math.abs(((x-sx)|0))<=1)&&(Math.abs(((y-sy)|0))<=1)))))){continue;}this.mine[y][x]=true;placed++;}
for(let y=0;(y<this.h);y++){for(let x=0;(x<this.w);x++){let c=0;for(let dy=-1;(dy<=1);dy++){for(let dx=-1;(dx<=1);dx++){let nx=((x+dx)|0);let ny=((y+dy)|0);if(((((((nx>=0)&&(ny>=0))&&(nx<this.w))&&(ny<this.h))&&this.mine[ny][nx]))){c++;}}
}this.num[y][x]=c;}
}this.started=true;}

reveal(x,y,r){if((((this.dead||this.won)||this.flag[y][x]))){return;}if(((!this.started))){this.place(x,y,r);}if((this.mine[y][x])){this.dead=true;this.open[y][x]=true;return;}
this.flood(x,y);this.checkWin();}

flood(x,y){if(((((((((x<0)||(y<0))||(x>=this.w))||(y>=this.h))||this.open[y][x])||this.flag[y][x])||this.mine[y][x]))){return;}this.open[y][x]=true;this.opened++;if(((this.num[y][x]===0))){for(let dy=-1;(dy<=1);dy++){for(let dx=-1;(dx<=1);dx++){this.flood(((x+dx)|0),((y+dy)|0));}}}}

chord(x,y,r){if((((!this.open[y][x])||(this.num[y][x]===0)))){return;}let f=0;for(let dy=-1;(dy<=1);dy++){for(let dx=-1;(dx<=1);dx++){let nx=((x+dx)|0);let ny=((y+dy)|0);if(((((((nx>=0)&&(ny>=0))&&(nx<this.w))&&(ny<this.h))&&this.flag[ny][nx]))){f++;}}
}if(((f!==this.num[y][x]))){return;}for(let dy=-1;(dy<=1);dy++){for(let dx=-1;(dx<=1);dx++){let nx=((x+dx)|0);let ny=((y+dy)|0);if((((((((nx>=0)&&(ny>=0))&&(nx<this.w))&&(ny<this.h))&&(!this.flag[ny][nx]))&&(!this.open[ny][nx])))){this.reveal(nx,ny,r);}}
}}

checkWin(){if(((this.opened===((Math.imul(this.w,this.h)-this.mines)|0)))){this.won=true;}}

flags(){let c=0;for(let r of this.flag){for(let v of r){if((v)){c++;}}}return c;}

constructor(w,h,mines){
this.w = 0;
this.h = 0;
this.mines = 0;
this.mine = null;
this.open = null;
this.flag = null;
this.num = null;
this.started = false;
this.dead = false;
this.won = false;
this.opened = 0;
{this.w=w;this.h=h;this.mines=mines;this.mine=J.arr([h,w],false);this.open=J.arr([h,w],false);this.flag=J.arr([h,w],false);this.num=J.arr([h,w],0);}
}
}
export class Blocks {
static N = 10;
static SHAPES = [[[0,0]],[[0,0],[1,0]],[[0,0],[0,1]],[[0,0],[1,0],[2,0]],[[0,0],[0,1],[0,2]],[[0,0],[1,0],[2,0],[3,0]],[[0,0],[1,0],[0,1],[1,1]],[[0,0],[1,0],[2,0],[0,1]],[[0,0],[1,0],[2,0],[2,1]],[[0,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[1,1],[2,1]],[[0,0],[1,0],[2,0],[1,1]],[[0,0],[1,0],[2,0],[3,0],[4,0]],[[0,0],[1,0],[2,0],[0,1],[0,2]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]],[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1],[0,2],[1,2],[2,2]]];
canPlace(s,ox,oy){for(let c of s){let x=((ox+c[0])|0);let y=((oy+c[1])|0);if(((((((x<0)||(y<0))||(x>=Blocks.N))||(y>=Blocks.N))||(this.b[y][x]!==0)))){return false;}}
return true;}

place(s,ox,oy,color){if(((!this.canPlace(s,ox,oy)))){return -1;}for(let c of s){this.b[((oy+c[1])|0)][((ox+c[0])|0)]=color;}this.score+=s.length;let rows=[];let cols=[];for(let y=0;(y<Blocks.N);y++){let f=true;for(let x=0;(x<Blocks.N);x++){if(((this.b[y][x]===0))){f=false;}}if((f)){rows.push(y);}}
for(let x=0;(x<Blocks.N);x++){let f=true;for(let y=0;(y<Blocks.N);y++){if(((this.b[y][x]===0))){f=false;}}if((f)){cols.push(x);}}
let lines=((rows.length+cols.length)|0);if(((lines>0))){this.combo++;for(let y of rows){for(let x=0;(x<Blocks.N);x++){this.b[y][x]=0;}}for(let x of cols){for(let y=0;(y<Blocks.N);y++){this.b[y][x]=0;}}this.score+=((Math.imul(Math.imul(lines,10),this.combo)+(((lines>1)?Math.imul((((lines-1)|0)),20):0)))|0);}
else {this.combo=0;}return lines;}

anyPlace(s){for(let y=0;(y<Blocks.N);y++){for(let x=0;(x<Blocks.N);x++){if((this.canPlace(s,x,y))){return true;}}}return false;}

gameOver(tray){for(let s of tray){if((((s!==null)&&this.anyPlace(s)))){return false;}}return true;}

constructor(){
this.b = J.arr([Blocks.N,Blocks.N],0);
this.score = 0;
this.combo = 0;
{}
}
}
export class Simon {
next(r){this.seq.push(r.nextInt(4));this.idx=0;this.level=this.seq.length;}

press(pad){if(((pad===this.seq[this.idx]))){this.idx++;return ((this.idx>=this.seq.length)?1:0);}
return -1;}

tempoMs(){return Math.max(220,((650-Math.imul(this.level,35))|0));}

constructor(){
this.seq = [];
this.idx = 0;
this.level = 0;
{}
}
}
export class Brick {
static circleRect(cx,cy,r,rx,ry,rw,rh){let nx=Math.max(rx,Math.min(cx,(rx+rw)));let ny=Math.max(ry,Math.min(cy,(ry+rh)));let dx=(cx-nx);let dy=(cy-ny);return (((dx*dx)+(dy*dy))<=(r*r));}

static paddleBounce(ballX,paddleX,paddleW,speed){let rel=Math.max(-1,Math.min(1,(((ballX-((paddleX+(paddleW/2)))))/((paddleW/2)))));let angle=(rel*J.toRadians(65));return [(Math.sin(angle)*speed),((-Math.cos(angle))*speed)];}

constructor(){
{}
}
}
export class Snake {
setDir(x,y){if((((this.body.length>1)&&(((((x===(-this.dx))&&(y===(-this.dy))))||(((x===(-this.ndx))&&(y===(-this.ndy))))))))){return;}this.ndx=x;this.ndy=y;}

spawnFood(r){let free=[];for(let y=0;(y<this.h);y++){for(let x=0;(x<this.w);x++){if(((!this.onBody(x,y)))){free.push([x,y]);}}}if(((free.length===0))){this.won=true;this.foodX=-1;this.foodY=-1;return;}
let c=free[r.nextInt(free.length)];this.foodX=c[0];this.foodY=c[1];}

onBody(x,y){for(let s of this.body){if((((s[0]===x)&&(s[1]===y)))){return true;}}return false;}

step(r){if(((this.dead||this.won))){return false;}this.dx=this.ndx;this.dy=this.ndy;let nx=((this.body[0][0]+this.dx)|0);let ny=((this.body[0][1]+this.dy)|0);if((((((nx<0)||(ny<0))||(nx>=this.w))||(ny>=this.h)))){this.dead=true;return false;}
let eat=((nx===this.foodX)&&(ny===this.foodY));let lim=(eat?this.body.length:((this.body.length-1)|0));for(let i=0;(i<lim);i++){if((((this.body[i][0]===nx)&&(this.body[i][1]===ny)))){this.dead=true;return false;}
}this.body.splice(0,0,[nx,ny]);if((eat)){this.score+=10;this.spawnFood(r);}
else {this.body.splice(((this.body.length-1)|0),1)[0];}return true;}

tickMs(){return Math.max(70,((190-Math.imul(((this.score/10)|0),6))|0));}

constructor(w,h,r){
this.w = 0;
this.h = 0;
this.body = [];
this.dx = 1;
this.dy = 0;
this.ndx = 1;
this.ndy = 0;
this.score = 0;
this.foodX = 0;
this.foodY = 0;
this.dead = false;
this.won = false;
{this.w=w;this.h=h;let cx=((w/2)|0);let cy=((h/2)|0);this.body.push([cx,cy]);this.body.push([((cx-1)|0),cy]);this.body.push([((cx-2)|0),cy]);this.spawnFood(r);}
}
}
export class Connect4 {
static W = 7;
static H = 6;
drop(col){if(((((this.winner!==0)||(col<0))||(col>=Connect4.W)))){return -1;}for(let y=((Connect4.H-1)|0);(y>=0);y--){if(((this.b[y][col]===0))){this.b[y][col]=this.turn;this.moves++;if((this.checkWin(col,y,this.turn))){this.winner=this.turn;}else {if(((this.moves===Math.imul(Connect4.W,Connect4.H)))){this.winner=3;}}let p=this.turn;this.turn=((this.turn===1)?2:1);return y;}
}return -1;}

checkWin(x,y,p){let dirs=[[1,0],[0,1],[1,1],[1,-1]];for(let d of dirs){let cells=[];cells.push([x,y]);for(let s=-1;(s<=1);s+=2){let nx=((x+Math.imul(d[0],s))|0);let ny=((y+Math.imul(d[1],s))|0);while(((((((nx>=0)&&(ny>=0))&&(nx<Connect4.W))&&(ny<Connect4.H))&&(this.b[ny][nx]===p)))){cells.push([nx,ny]);nx+=Math.imul(d[0],s);ny+=Math.imul(d[1],s);}
}
if(((cells.length>=4))){this.winCells=J.arr([Math.imul(cells.length,2)],0);for(let i=0;(i<cells.length);i++){this.winCells[Math.imul(i,2)]=cells[i][0];this.winCells[((Math.imul(i,2)+1)|0)]=cells[i][1];}
return true;}
}
return false;}

full(col){return (this.b[0][col]!==0);}

aiMove(r){let me=this.turn;let opp=((me===1)?2:1);let win=this.winningCol(me);if(((win>=0))){return win;}let block=this.winningCol(opp);if(((block>=0))){return block;}let pref=[3,2,4,1,5,0,6];let cand=[];for(let c of pref){if(((!this.full(c)))){cand.push(c);if(((cand.length>=3))){break;}}
}if(((cand.length===0))){return -1;}if((((!this.full(3))&&(r.nextInt(2)===0)))){return 3;}return cand[r.nextInt(cand.length)];}

winningCol(p){for(let c=0;(c<Connect4.W);c++){if((this.full(c))){continue;}let y=((Connect4.H-1)|0);while(((this.b[y][c]!==0))){y--;}this.b[y][c]=p;let w=this.checkWin(c,y,p);this.b[y][c]=0;if((w)){this.winCells=null;return c;}
}
return -1;}

constructor(){
this.b = J.arr([Connect4.H,Connect4.W],0);
this.turn = 1;
this.winner = 0;
this.moves = 0;
this.winCells = null;
{}
}
}
export class Nonogram {
static generate(n,r){let s=J.arr([n,n],false);for(let y=0;(y<n);y++){for(let x=0;(x<n);x++){s[y][x]=(r.nextInt(100)<55);}}for(let y=0;(y<n);y++){let any=false;for(let x=0;(x<n);x++){any=((any|s[y][x])!==0);}if(((!any))){s[y][r.nextInt(n)]=true;}}
for(let x=0;(x<n);x++){let any=false;for(let y=0;(y<n);y++){any=((any|s[y][x])!==0);}if(((!any))){s[r.nextInt(n)][x]=true;}}
return new Nonogram(s);}

rowHints(y){let out=[];let run=0;for(let x=0;(x<this.n);x++){if((this.sol[y][x])){run++;}else {if(((run>0))){out.push(run);run=0;}
}}
if((((run>0)||(out.length===0)))){out.push(run);}return out;}

colHints(x){let out=[];let run=0;for(let y=0;(y<this.n);y++){if((this.sol[y][x])){run++;}else {if(((run>0))){out.push(run);run=0;}
}}
if((((run>0)||(out.length===0)))){out.push(run);}return out;}

tap(x,y){if((this.solved)){return true;}this.state[y][x]=((((this.state[y][x]+1)|0))%3);if((((this.state[y][x]===1)&&(!this.sol[y][x])))){this.mistakes++;}this.solved=this.check();return this.solved;}

check(){for(let y=0;(y<this.n);y++){for(let x=0;(x<this.n);x++){if(((((this.state[y][x]===1))!==this.sol[y][x]))){return false;}}}return true;}

filledCorrect(){let c=0;for(let y=0;(y<this.n);y++){for(let x=0;(x<this.n);x++){if((((this.state[y][x]===1)&&this.sol[y][x]))){c++;}}}return c;}

totalFilled(){let c=0;for(let row of this.sol){for(let v of row){if((v)){c++;}}}return c;}

constructor(sol){
this.n = 0;
this.sol = null;
this.mark = null;
this.state = null;
this.mistakes = 0;
this.solved = false;
{this.sol=sol;this.n=sol.length;this.state=J.arr([this.n,this.n],0);this.mark=J.arr([this.n,this.n],false);}
}
}
export class Sudoku {
fill(b,r){let cell=Sudoku.bestCell(b);if(((cell===null))){return true;}let x=cell[0];let y=cell[1];let vals=[...[1,2,3,4,5,6,7,8,9]];J.shuffle(vals,r);for(let v of vals){if((Sudoku.ok(b,x,y,v))){b[y][x]=v;if((this.fill(b,r))){return true;}b[y][x]=0;}
}return false;}

static bestCell(b){let best=null;let bestCount=10;for(let y=0;(y<9);y++){for(let x=0;(x<9);x++){if(((b[y][x]===0))){let c=0;for(let v=1;(v<=9);v++){if((Sudoku.ok(b,x,y,v))){c++;}}if(((c<bestCount))){bestCount=c;best=[x,y];if(((c<=1))){return best;}}
}
}}return best;}

static ok(b,x,y,v){for(let i=0;(i<9);i++){if((((b[y][i]===v)||(b[i][x]===v)))){return false;}}let bx=Math.imul(((x/3)|0),3);let by=Math.imul(((y/3)|0),3);for(let j=0;(j<3);j++){for(let i=0;(i<3);i++){if(((b[((by+j)|0)][((bx+i)|0)]===v))){return false;}}}return true;}

static countSolutions(src,cap){let b=J.arr([9],null);for(let y=0;(y<9);y++){b[y]=src[y].slice();}return Sudoku.countRec(b,cap);}

static countRec(b,cap){let cell=Sudoku.bestCell(b);if(((cell===null))){return 1;}let x=cell[0];let y=cell[1];let total=0;for(let v=1;(v<=9);v++){if((Sudoku.ok(b,x,y,v))){b[y][x]=v;total+=Sudoku.countRec(b,((cap-total)|0));b[y][x]=0;if(((total>=cap))){return total;}}
}return total;}

set(x,y,v){if(((((this.solved||this.given[y][x])||(v<1))||(v>9)))){return -1;}if(((this.puzzle[y][x]===v))){return 1;}if(((this.solution[y][x]===v))){this.puzzle[y][x]=v;this.notes[y][x].fill(false);this.solved=(this.remaining()===0);return 1;}
this.errors++;return 0;}

erase(x,y){if((((!this.given[y][x])&&(!this.solved)))){this.puzzle[y][x]=0;this.notes[y][x].fill(false);}
}

toggleNote(x,y,v){if(((((this.given[y][x]||(this.puzzle[y][x]!==0))||(v<1))||(v>9)))){return;}this.notes[y][x][v]=(!this.notes[y][x][v]);}

remaining(){let c=0;for(let y=0;(y<9);y++){for(let x=0;(x<9);x++){if(((this.puzzle[y][x]===0))){c++;}}}return c;}

validSolution(){for(let y=0;(y<9);y++){for(let x=0;(x<9);x++){let v=this.solution[y][x];if((((v<1)||(v>9)))){return false;}this.solution[y][x]=0;let good=Sudoku.ok(this.solution,x,y,v);this.solution[y][x]=v;if(((!good))){return false;}}
}return true;}

constructor(diff,r){
this.puzzle = J.arr([9,9],0);
this.solution = J.arr([9,9],0);
this.given = J.arr([9,9],false);
this.notes = J.arr([9,9,10],false);
this.errors = 0;
this.clues = 0;
this.solved = false;
{let target=((diff===0)?40:((diff===1)?32:26));this.fill(this.solution,r);for(let y=0;(y<9);y++){this.puzzle[y]=this.solution[y].slice();}let cells=[];for(let y=0;(y<9);y++){for(let x=0;(x<9);x++){cells.push([x,y]);}}J.shuffle(cells,r);this.clues=81;for(let c of cells){if(((this.clues<=target))){break;}let x=c[0];let y=c[1];let bak=this.puzzle[y][x];this.puzzle[y][x]=0;if(((Sudoku.countSolutions(this.puzzle,2)!==1))){this.puzzle[y][x]=bak;}else {this.clues--;}}
for(let y=0;(y<9);y++){for(let x=0;(x<9);x++){this.given[y][x]=(this.puzzle[y][x]!==0);}}}
}
}
export class Puzzle15 {
blank(){for(let i=0;(i<this.tiles.length);i++){if(((this.tiles[i]===0))){return i;}}return -1;}

swap(a,b){let t=this.tiles[a];this.tiles[a]=this.tiles[b];this.tiles[b]=t;}

tap(idx){if(((((idx<0)||(idx>=this.tiles.length))||(this.tiles[idx]===0)))){return false;}let b=this.blank();let bx=(b%this.n);let by=((b/this.n)|0);let x=(idx%this.n);let y=((idx/this.n)|0);if((((x!==bx)&&(y!==by)))){return false;}let step=((x===bx)?(((y>by)?this.n:(-this.n))):(((x>bx)?1:-1)));let cur=b;while(((cur!==idx))){this.swap(cur,((cur+step)|0));cur+=step;}
this.moves++;return true;}

solved(){for(let i=0;(i<((this.tiles.length-1)|0));i++){if(((this.tiles[i]!==((i+1)|0)))){return false;}}return (this.tiles[((this.tiles.length-1)|0)]===0);}

correct(){let c=0;for(let i=0;(i<((this.tiles.length-1)|0));i++){if(((this.tiles[i]===((i+1)|0)))){c++;}}return c;}

constructor(n,r){
this.n = 0;
this.tiles = null;
this.moves = 0;
{this.n=n;this.tiles=J.arr([Math.imul(n,n)],0);for(let i=0;(i<((Math.imul(n,n)-1)|0));i++){this.tiles[i]=((i+1)|0);}this.tiles[((Math.imul(n,n)-1)|0)]=0;let prevBlank=-1;let steps=((n===3)?80:200);for(let s=0;(s<steps);s++){let opts=[];let b=this.blank();let bx=(b%n);let by=((b/n)|0);let d=[[1,0],[-1,0],[0,1],[0,-1]];for(let dd of d){let nx=((bx+dd[0])|0);let ny=((by+dd[1])|0);if((((((nx>=0)&&(ny>=0))&&(nx<n))&&(ny<n)))){let idx=((Math.imul(ny,n)+nx)|0);if(((idx!==prevBlank))){opts.push(idx);}}
}
let pick=opts[r.nextInt(opts.length)];prevBlank=b;this.swap(b,pick);}
if((this.solved())){let b=this.blank();this.swap(b,(((b%n)>0)?((b-1)|0):((b+1)|0)));}
this.moves=0;}
}
}
export class Reversi {
static W = [[120,-20,20,5,5,20,-20,120],[-20,-40,-5,-5,-5,-5,-40,-20],[20,-5,15,3,3,15,-5,20],[5,-5,3,3,3,3,-5,5],[5,-5,3,3,3,3,-5,5],[20,-5,15,3,3,15,-5,20],[-20,-40,-5,-5,-5,-5,-40,-20],[120,-20,20,5,5,20,-20,120]];
flips(x,y,p){let out=[];if(((((((x<0)||(y<0))||(x>=8))||(y>=8))||(this.b[y][x]!==0)))){return out;}let opp=((p===1)?2:1);for(let dy=-1;(dy<=1);dy++){for(let dx=-1;(dx<=1);dx++){if((((dx===0)&&(dy===0)))){continue;}let line=[];let nx=((x+dx)|0);let ny=((y+dy)|0);while(((((((nx>=0)&&(ny>=0))&&(nx<8))&&(ny<8))&&(this.b[ny][nx]===opp)))){line.push([nx,ny]);nx+=dx;ny+=dy;}
if((((((((!(line.length===0))&&(nx>=0))&&(ny>=0))&&(nx<8))&&(ny<8))&&(this.b[ny][nx]===p)))){out.push(...line);}}
}return out;}

validMoves(p){let out=[];for(let y=0;(y<8);y++){for(let x=0;(x<8);x++){if(((!(this.flips(x,y,p).length===0)))){out.push([x,y]);}}}return out;}

play(x,y){if((this.over)){return -1;}let f=this.flips(x,y,this.turn);if(((f.length===0))){return -1;}let p=this.turn;this.b[y][x]=p;for(let c of f){this.b[c[1]][c[0]]=p;}this.lastPass=false;let opp=((p===1)?2:1);if(((!(this.validMoves(opp).length===0)))){this.turn=opp;}else {if(((!(this.validMoves(p).length===0)))){this.turn=p;this.lastPass=true;}
else {this.over=true;let s1=this.score(1);let s2=this.score(2);this.winner=((s1>s2)?1:((s2>s1)?2:3));}
}return f.length;}

score(p){let c=0;for(let row of this.b){for(let v of row){if(((v===p))){c++;}}}return c;}

aiMove(r,level){let moves=this.validMoves(this.turn);if(((moves.length===0))){return null;}if((((level===0)&&(r.nextInt(2)===0)))){return moves[r.nextInt(moves.length)];}let me=this.turn;let opp=((me===1)?2:1);let best=null;let bestVal=(-2147483648);for(let m of moves){let f=this.flips(m[0],m[1],me);let val=((Reversi.W[m[1]][m[0]]+Math.imul(f.length,2))|0);let bak=J.arr([8],null);for(let i=0;(i<8);i++){bak[i]=this.b[i].slice();}this.b[m[1]][m[0]]=me;for(let c of f){this.b[c[1]][c[0]]=me;}val-=Math.imul(this.validMoves(opp).length,3);for(let om of this.validMoves(opp)){if(((Reversi.W[om[1]][om[0]]>=120))){val-=80;}}this.b=bak;if(((level===0))){val+=r.nextInt(30);}if(((val>bestVal))){bestVal=val;best=m;}
}
return best;}

constructor(){
this.b = J.arr([8,8],0);
this.turn = 1;
this.winner = 0;
this.over = false;
this.lastPass = false;
{this.b[3][3]=2;this.b[4][4]=2;this.b[3][4]=1;this.b[4][3]=1;}
}
}
export class Klondike {
static rank(c){return (((c%13)+1)|0);}

static suit(c){return ((c/13)|0);}

static red(c){let s=Klondike.suit(c);return ((s===1)||(s===2));}

foundationCount(){let n=0;for(let f of this.foundation){n+=f.length;}return n;}

snapshot(){let s=J.arr([13],null);s[0]=Klondike.toArr(this.stock);s[1]=Klondike.toArr(this.waste);for(let i=0;(i<4);i++){s[((2+i)|0)]=Klondike.toArr(this.foundation[i]);}for(let i=0;(i<7);i++){s[((6+i)|0)]=Klondike.toArr(this.tableau[i]);}return s;}

static toArr(l){let a=J.arr([l.length],0);for(let i=0;(i<a.length);i++){a[i]=l[i];}return a;}

pushUndo(){this.undoStack.unshift(this.snapshot());if(((this.undoStack.length>200))){this.undoStack.pop();}}

canUndo(){return (!(this.undoStack.length===0));}

undo(){if(((this.undoStack.length===0))){return false;}let s=this.undoStack.shift();Klondike.restore(this.stock,s[0]);Klondike.restore(this.waste,s[1]);for(let i=0;(i<4);i++){Klondike.restore(this.foundation[i],s[((2+i)|0)]);}for(let i=0;(i<7);i++){Klondike.restore(this.tableau[i],s[((6+i)|0)]);}this.moves++;this.won=(this.foundationCount()===52);return true;}

static restore(l,a){l.length=0;for(let v of a){l.push(v);}}

draw(){if((this.won)){return false;}if((((this.stock.length===0)&&(this.waste.length===0)))){return false;}this.pushUndo();if(((!(this.stock.length===0)))){this.waste.push(this.stock.splice(((this.stock.length-1)|0),1)[0]);}else {while(((!(this.waste.length===0)))){this.stock.push(this.waste.splice(((this.waste.length-1)|0),1)[0]);}}
this.moves++;return true;}

canFoundation(card){let f=this.foundation[Klondike.suit(card)];return (Klondike.rank(card)===((f.length+1)|0));}

canTableau(card,col){let pile=this.tableau[col];if(((pile.length===0))){return (Klondike.rank(card)===13);}let top=pile[((pile.length-1)|0)];if(((top>=100))){return false;}return ((Klondike.red(card)!==Klondike.red(top))&&(Klondike.rank(card)===((Klondike.rank(top)-1)|0)));}

flipTop(col){let pile=this.tableau[col];if(((!(pile.length===0)))){let top=pile[((pile.length-1)|0)];if(((top>=100))){pile[((pile.length-1)|0)]=((top-100)|0);}}
}

afterMove(){this.moves++;this.won=(this.foundationCount()===52);}

tapWaste(){if(((this.won||(this.waste.length===0)))){return false;}let card=this.waste[((this.waste.length-1)|0)];if((this.canFoundation(card))){this.pushUndo();this.waste.splice(((this.waste.length-1)|0),1)[0];this.foundation[Klondike.suit(card)].push(card);this.afterMove();return true;}
for(let col=0;(col<7);col++){if((this.canTableau(card,col))){this.pushUndo();this.waste.splice(((this.waste.length-1)|0),1)[0];this.tableau[col].push(card);this.afterMove();return true;}
}return false;}

tapTableau(col,idx){if((((this.won||(col<0))||(col>=7)))){return false;}let pile=this.tableau[col];if((((idx<0)||(idx>=pile.length)))){return false;}let card=pile[idx];if(((card>=100))){return false;}let single=(idx===((pile.length-1)|0));if(((single&&this.canFoundation(card)))){this.pushUndo();pile.splice(idx,1)[0];this.foundation[Klondike.suit(card)].push(card);this.flipTop(col);this.afterMove();return true;}
for(let to=0;(to<7);to++){if((((to===col)||(!this.canTableau(card,to))))){continue;}if((((this.tableau[to].length===0)&&(idx===0)))){continue;}this.pushUndo();let seq=[...J.subList(pile,idx,pile.length)];J.subList(pile,idx,pile.length).length=0;this.tableau[to].push(...seq);this.flipTop(col);this.afterMove();return true;}
return false;}

tapFoundation(suit){if((((this.won||(suit<0))||(suit>=4)))){return false;}let f=this.foundation[suit];if(((f.length===0))){return false;}let card=f[((f.length-1)|0)];for(let col=0;(col<7);col++){if((this.canTableau(card,col))){this.pushUndo();f.splice(((f.length-1)|0),1)[0];this.tableau[col].push(card);this.afterMove();return true;}
}return false;}

autoFoundation(){let n=0;let progress=true;while(((progress&&(!this.won)))){progress=false;if((((!(this.waste.length===0))&&this.canFoundation(this.waste[((this.waste.length-1)|0)])))){if(((n===0))){this.pushUndo();}let c=this.waste.splice(((this.waste.length-1)|0),1)[0];this.foundation[Klondike.suit(c)].push(c);n++;progress=true;continue;}
for(let col=0;(col<7);col++){let pile=this.tableau[col];if(((pile.length===0))){continue;}let top=pile[((pile.length-1)|0)];if((((top<100)&&this.canFoundation(top)))){if(((n===0))){this.pushUndo();}pile.splice(((pile.length-1)|0),1)[0];this.foundation[Klondike.suit(top)].push(top);this.flipTop(col);n++;progress=true;break;}
}
}
if(((n>0))){this.afterMove();}return n;}

hasCardMove(){if(((!(this.waste.length===0)))){let c=this.waste[((this.waste.length-1)|0)];if((this.canFoundation(c))){return true;}for(let col=0;(col<7);col++){if((this.canTableau(c,col))){return true;}}}
for(let col=0;(col<7);col++){let pile=this.tableau[col];for(let i=0;(i<pile.length);i++){let c=pile[i];if(((c>=100))){continue;}if((((i===((pile.length-1)|0))&&this.canFoundation(c)))){return true;}for(let to=0;(to<7);to++){if((((to===col)||(!this.canTableau(c,to))))){continue;}if((((this.tableau[to].length===0)&&(i===0)))){continue;}return true;}
}
}
return false;}

faceUpCount(){let n=0;for(let p of this.tableau){for(let c of p){if(((c<100))){n++;}}}return n;}

constructor(r){
this.stock = [];
this.waste = [];
this.foundation = [];
this.tableau = [];
this.moves = 0;
this.won = false;
this.undoStack = [];
{let deck=[];for(let i=0;(i<52);i++){deck.push(i);}J.shuffle(deck,r);for(let i=0;(i<4);i++){this.foundation.push([]);}let idx=0;for(let col=0;(col<7);col++){let pile=[];for(let k=0;(k<=col);k++){let c=deck[idx++];pile.push(((k<col)?((c+100)|0):c));}
this.tableau.push(pile);}
while(((idx<52))){this.stock.push(deck[idx++]);}}
}
}
export class Checkers {
static owner(v){return (((v===1)||(v===3))?1:(((v===2)||(v===4))?2:0));}

static king(v){return ((v===3)||(v===4));}

count(p){let n=0;for(let row of this.b){for(let v of row){if(((Checkers.owner(v)===p))){n++;}}}return n;}

movesFor(x,y,capturesOnly){let out=[];let v=this.b[y][x];if(((v===0))){return out;}let p=Checkers.owner(v);let opp=((p===1)?2:1);let dirs=[[1,1],[1,-1],[-1,1],[-1,-1]];if((Checkers.king(v))){for(let d of dirs){let nx=((x+d[0])|0);let ny=((y+d[1])|0);let jumped=false;let jx=-1;let jy=-1;while((((((nx>=0)&&(ny>=0))&&(nx<8))&&(ny<8)))){let t=this.b[ny][nx];if(((t===0))){if((jumped)){out.push([x,y,nx,ny,jx,jy]);}else {if(((!capturesOnly))){out.push([x,y,nx,ny,-1,-1]);}}}
else {if((((Checkers.owner(t)===opp)&&(!jumped)))){jumped=true;jx=nx;jy=ny;}
else {break;}}nx+=d[0];ny+=d[1];}
}
}
else {let fwd=((p===1)?-1:1);if(((!capturesOnly))){for(let dx of [-1,1]){let nx=((x+dx)|0);let ny=((y+fwd)|0);if(((((((nx>=0)&&(ny>=0))&&(nx<8))&&(ny<8))&&(this.b[ny][nx]===0)))){out.push([x,y,nx,ny,-1,-1]);}}
}for(let d of dirs){let mx=((x+d[0])|0);let my=((y+d[1])|0);let nx=((x+Math.imul(2,d[0]))|0);let ny=((y+Math.imul(2,d[1]))|0);if((((((nx<0)||(ny<0))||(nx>=8))||(ny>=8)))){continue;}if((((Checkers.owner(this.b[my][mx])===opp)&&(this.b[ny][nx]===0)))){out.push([x,y,nx,ny,mx,my]);}}
}
if((capturesOnly)){J.removeIf(out,(m)=>((m[4]<0)));}return out;}

legalMoves(p){if(((this.winner!==0))){return [];}if((((this.mustX>=0)&&(Checkers.owner(this.b[this.mustY][this.mustX])===p)))){return this.movesFor(this.mustX,this.mustY,true);}let caps=[];let all=[];for(let y=0;(y<8);y++){for(let x=0;(x<8);x++){if(((Checkers.owner(this.b[y][x])===p))){caps.push(...this.movesFor(x,y,true));all.push(...this.movesFor(x,y,false));}
}}return ((caps.length===0)?all:caps);}

hasCapture(p){for(let y=0;(y<8);y++){for(let x=0;(x<8);x++){if((((Checkers.owner(this.b[y][x])===p)&&(!(this.movesFor(x,y,true).length===0))))){return true;}}}return false;}

apply(m){let v=this.b[m[1]][m[0]];let p=Checkers.owner(v);this.b[m[1]][m[0]]=0;let captured=(m[4]>=0);if((captured)){this.b[m[5]][m[4]]=0;}let promoted=false;if((((!Checkers.king(v))&&(((((p===1)&&(m[3]===0)))||(((p===2)&&(m[3]===7)))))))){v=((p===1)?3:4);promoted=true;}
this.b[m[3]][m[2]]=v;this.mustX=-1;this.mustY=-1;if((((captured&&(!promoted))&&(!(this.movesFor(m[2],m[3],true).length===0))))){this.mustX=m[2];this.mustY=m[3];this.turn=p;this.updateWinner();return (this.winner===0);}
this.turn=((p===1)?2:1);this.updateWinner();return false;}

updateWinner(){if(((this.count(1)===0))){this.winner=2;}else {if(((this.count(2)===0))){this.winner=1;}else {if(((this.legalMoves(this.turn).length===0))){this.winner=((this.turn===1)?2:1);}}}}

copy(){let c=new Checkers();for(let y=0;(y<8);y++){c.b[y]=this.b[y].slice();}c.turn=this.turn;c.winner=this.winner;c.mustX=this.mustX;c.mustY=this.mustY;return c;}

evaluate(){let s=0;for(let y=0;(y<8);y++){for(let x=0;(x<8);x++){let v=this.b[y][x];if(((v===0))){continue;}let val=(Checkers.king(v)?320:100);if(((v===2))){val+=Math.imul(y,4);}if(((v===1))){val+=Math.imul((((7-y)|0)),4);}if((((((x>=2)&&(x<=5))&&(y>=2))&&(y<=5)))){val+=6;}s+=((Checkers.owner(v)===2)?val:(-val));}
}return s;}

minimax(depth,alpha,beta){if(((this.winner===2))){return ((100000+depth)|0);}if(((this.winner===1))){return ((-100000-depth)|0);}if(((depth===0))){return this.evaluate();}let moves=this.legalMoves(this.turn);if(((moves.length===0))){return ((this.turn===2)?((-100000-depth)|0):((100000+depth)|0));}moves.sort((a,c)=>(J.Integer_compare(((c[4]>=0)?1:0),((a[4]>=0)?1:0))));if(((this.turn===2))){let best=(-2147483648);for(let m of moves){let c=this.copy();c.apply(m);best=Math.max(best,c.minimax(((depth-1)|0),alpha,beta));alpha=Math.max(alpha,best);if(((beta<=alpha))){break;}}
return best;}
else {let best=2147483647;for(let m of moves){let c=this.copy();c.apply(m);best=Math.min(best,c.minimax(((depth-1)|0),alpha,beta));beta=Math.min(beta,best);if(((beta<=alpha))){break;}}
return best;}
}

aiMove(r,level){let moves=this.legalMoves(2);if(((moves.length===0))){return null;}if(((moves.length===1))){return moves[0];}let depth=((level===0)?2:4);let best=null;let bestVal=(-2147483648);let shuffled=[...moves];J.shuffle(shuffled,r);for(let m of shuffled){let c=this.copy();c.apply(m);let val=c.minimax(((depth-1)|0),(-2147483648),2147483647);if(((level===0))){val+=r.nextInt(60);}if(((val>bestVal))){bestVal=val;best=m;}
}
return best;}

constructor(){
this.b = J.arr([8,8],0);
this.turn = 1;
this.winner = 0;
this.mustX = -1;
this.mustY = -1;
{for(let y=0;(y<8);y++){for(let x=0;(x<8);x++){if(((((((x+y)|0))%2)===0))){continue;}if(((y<3))){this.b[y][x]=2;}else {if(((y>4))){this.b[y][x]=1;}}}
}}
}
}
export class Kniffel {
static CATS = ["Einser","Zweier","Dreier","Vierer","Fünfer","Sechser","Dreierpasch","Viererpasch","Full House","Kleine Straße","Große Straße","Kniffel","Chance"];
rolled(){return (this.rollsLeft<3);}

roll(r){if((((this.rollsLeft<=0)||this.finished()))){return false;}for(let i=0;(i<5);i++){if(((!this.held[i]))){this.dice[i]=((r.nextInt(6)+1)|0);}}this.rollsLeft--;return true;}

toggleHold(i){if(((this.rolled()&&(this.rollsLeft>0)))){this.held[i]=(!this.held[i]);}}

static scoreFor(cat,d){let cnt=J.arr([7],0);let sum=0;for(let v of d){cnt[v]++;sum+=v;}
if(((cat<6))){return Math.imul(cnt[((cat+1)|0)],(((cat+1)|0)));}switch((cat)){case 6:for(let v=1;(v<=6);v++){if(((cnt[v]>=3))){return sum;}}return 0;case 7:for(let v=1;(v<=6);v++){if(((cnt[v]>=4))){return sum;}}return 0;case 8:{let three=false;let two=false;for(let v=1;(v<=6);v++){if(((cnt[v]===3))){three=true;}if(((cnt[v]===2))){two=true;}if(((cnt[v]===5))){return 25;}}
return ((three&&two)?25:0);}
case 9:return ((((Kniffel.hasRun(cnt,1,4)||Kniffel.hasRun(cnt,2,5))||Kniffel.hasRun(cnt,3,6)))?30:0);case 10:return (((Kniffel.hasRun(cnt,1,5)||Kniffel.hasRun(cnt,2,6)))?40:0);case 11:for(let v=1;(v<=6);v++){if(((cnt[v]===5))){return 50;}}return 0;default:return sum;}
}

static hasRun(cnt,from,to){for(let v=from;(v<=to);v++){if(((cnt[v]===0))){return false;}}return true;}

enter(cat){if((((((!this.rolled())||(cat<0))||(cat>=13))||(this.scores[cat]>=0)))){return -1;}let pts=Kniffel.scoreFor(cat,this.dice);this.scores[cat]=pts;this.rollsLeft=3;this.held.fill(false);this.dice.fill(0);this.round++;return pts;}

upperSum(){let s=0;for(let i=0;(i<6);i++){if(((this.scores[i]>0))){s+=this.scores[i];}}return s;}

bonus(){return ((this.upperSum()>=63)?35:0);}

total(){let s=this.bonus();for(let v of this.scores){if(((v>0))){s+=v;}}return s;}

filled(){let n=0;for(let v of this.scores){if(((v>=0))){n++;}}return n;}

finished(){return (this.filled()===13);}

constructor(){
this.dice = J.arr([5],0);
this.held = J.arr([5],false);
this.scores = J.arr([13],0);
this.rollsLeft = 3;
this.round = 1;
{this.scores.fill(-1);}
}
}
export class AirHockey {
static W = 100;
static H = 160;
static PUCK_R = 3.4;
static PADDLE_R = 6.5;
static GOAL_W = 34;
static WIN_SCORE = 7;
start(){this.started=true;}

movePlayer(x,y){this.playerX=AirHockey.clamp(x,AirHockey.PADDLE_R,(AirHockey.W-AirHockey.PADDLE_R));this.playerY=AirHockey.clamp(y,((AirHockey.H/2)+AirHockey.PADDLE_R),(AirHockey.H-AirHockey.PADDLE_R));}

static clamp(v,lo,hi){return Math.max(lo,Math.min(hi,v));}

moveAi(dt){let tx=(AirHockey.W/2);let ty=18;if(((this.puckY<(AirHockey.H*0.62)))){tx=this.puckX;ty=Math.max(12,(this.puckY-4));}
let maxStep=(52*dt);this.aiX+=AirHockey.clamp((tx-this.aiX),(-maxStep),maxStep);this.aiY+=AirHockey.clamp((ty-this.aiY),((-maxStep)*0.8),(maxStep*0.8));this.aiX=AirHockey.clamp(this.aiX,AirHockey.PADDLE_R,(AirHockey.W-AirHockey.PADDLE_R));this.aiY=AirHockey.clamp(this.aiY,AirHockey.PADDLE_R,((AirHockey.H/2)-AirHockey.PADDLE_R));}

step(dt){if((((this.winner!==0)||(!this.started)))){return ((this.winner!==0)?3:0);}if(((this.freeze>0))){this.freeze--;return 0;}
this.moveAi(dt);let sub=Math.max(1,((Math.ceil((dt/0.004)))|0));let h=(dt/sub);for(let i=0;(i<sub);i++){this.puckX+=(this.puckVX*h);this.puckY+=(this.puckVY*h);if(((this.puckX<AirHockey.PUCK_R))){this.puckX=AirHockey.PUCK_R;this.puckVX=Math.abs(this.puckVX);}
if(((this.puckX>(AirHockey.W-AirHockey.PUCK_R)))){this.puckX=(AirHockey.W-AirHockey.PUCK_R);this.puckVX=(-Math.abs(this.puckVX));}
let inGoalX=(Math.abs((this.puckX-(AirHockey.W/2)))<(AirHockey.GOAL_W/2));if(((this.puckY<AirHockey.PUCK_R))){if(((inGoalX&&(this.puckY<0)))){return this.goal(true);}if(((!inGoalX))){this.puckY=AirHockey.PUCK_R;this.puckVY=Math.abs(this.puckVY);}
}
if(((this.puckY>(AirHockey.H-AirHockey.PUCK_R)))){if(((inGoalX&&(this.puckY>AirHockey.H)))){return this.goal(false);}if(((!inGoalX))){this.puckY=(AirHockey.H-AirHockey.PUCK_R);this.puckVY=(-Math.abs(this.puckVY));}
}
this.hitPaddle(this.playerX,this.playerY);this.hitPaddle(this.aiX,this.aiY);this.puckVX*=0.9995;this.puckVY*=0.9995;let sp=Math.hypot(this.puckVX,this.puckVY);if((((sp>0)&&(sp<26)))){this.puckVX*=(26/sp);this.puckVY*=(26/sp);}
if(((sp>150))){this.puckVX*=(150/sp);this.puckVY*=(150/sp);}
}
return 0;}

goal(playerScored){if((playerScored)){this.playerScore++;}else {this.aiScore++;}if((((this.playerScore>=AirHockey.WIN_SCORE)||(this.aiScore>=AirHockey.WIN_SCORE)))){this.winner=((this.playerScore>=AirHockey.WIN_SCORE)?1:2);return 3;}
this.puckX=(AirHockey.W/2);this.puckY=(AirHockey.H/2);this.puckVX=0;this.puckVY=(playerScored?-42:42);this.freeze=45;return (playerScored?1:2);}

hitPaddle(px,py){let dx=(this.puckX-px);let dy=(this.puckY-py);let dist=Math.hypot(dx,dy);let min=(AirHockey.PUCK_R+AirHockey.PADDLE_R);if((((dist>=min)||(dist===0)))){return;}let nx=(dx/dist);let ny=(dy/dist);this.puckX=(px+(nx*min));this.puckY=(py+(ny*min));let dot=((this.puckVX*nx)+(this.puckVY*ny));if(((dot<0))){this.puckVX-=((2*dot)*nx);this.puckVY-=((2*dot)*ny);}
this.puckVX+=(nx*22);this.puckVY+=(ny*22);}

constructor(){
this.puckX = (AirHockey.W/2);
this.puckY = (AirHockey.H/2);
this.puckVX = 0;
this.puckVY = 42;
this.playerX = (AirHockey.W/2);
this.playerY = (AirHockey.H-18);
this.aiX = (AirHockey.W/2);
this.aiY = 18;
this.playerScore = 0;
this.aiScore = 0;
this.winner = 0;
this.freeze = 45;
this.started = false;
{}
}
}
export class Maze {
static BALL_R = 0.3;
generate(r){let seen=J.arr([this.rows,this.cols],false);let stack=[];stack.unshift([0,0]);seen[0][0]=true;let dirs=[[0,-1,1,4],[1,0,2,8],[0,1,4,1],[-1,0,8,2]];while(((!(stack.length===0)))){let cur=(stack[0]??null);let opts=[];for(let d of dirs){let nx=((cur[0]+d[0])|0);let ny=((cur[1]+d[1])|0);if(((((((nx>=0)&&(ny>=0))&&(nx<this.cols))&&(ny<this.rows))&&(!seen[ny][nx])))){opts.push(d);}}
if(((opts.length===0))){stack.shift();continue;}
let d=opts[r.nextInt(opts.length)];let nx=((cur[0]+d[0])|0);let ny=((cur[1]+d[1])|0);this.walls[cur[1]][cur[0]]&=(~d[2]);this.walls[ny][nx]&=(~d[3]);seen[ny][nx]=true;stack.unshift([nx,ny]);}
}

goalX(){return ((this.cols-1)|0);}

goalY(){return ((this.rows-1)|0);}

shortestPath(){let dist=J.arr([this.rows,this.cols],0);for(let row of dist){row.fill(-1);}let q=[];q.push([0,0]);dist[0][0]=0;let dirs=[[0,-1,1],[1,0,2],[0,1,4],[-1,0,8]];while(((!(q.length===0)))){let cur=(q.shift()??null);if((((cur[0]===this.goalX())&&(cur[1]===this.goalY())))){return dist[cur[1]][cur[0]];}for(let d of dirs){if(((((this.walls[cur[1]][cur[0]]&d[2]))!==0))){continue;}let nx=((cur[0]+d[0])|0);let ny=((cur[1]+d[1])|0);if(((((((nx<0)||(ny<0))||(nx>=this.cols))||(ny>=this.rows))||(dist[ny][nx]>=0)))){continue;}dist[ny][nx]=((dist[cur[1]][cur[0]]+1)|0);q.push([nx,ny]);}
}
return -1;}

moveBall(dx,dy){if((this.solved)){return true;}let sub=Math.max(1,((Math.ceil((Math.max(Math.abs(dx),Math.abs(dy))/0.05)))|0));for(let i=0;(i<sub);i++){this.tryMove((dx/sub),0);this.tryMove(0,(dy/sub));}
if((((((((this.ballX)|0)===this.goalX())&&(((this.ballY)|0)===this.goalY()))&&(Math.abs((this.ballX-((this.goalX()+0.5))))<0.45))&&(Math.abs((this.ballY-((this.goalY()+0.5))))<0.45)))){this.solved=true;}return this.solved;}

tryMove(dx,dy){let nx=(this.ballX+dx);let ny=(this.ballY+dy);let cx=((Math.floor(this.ballX))|0);let cy=((Math.floor(this.ballY))|0);cx=Math.max(0,Math.min(((this.cols-1)|0),cx));cy=Math.max(0,Math.min(((this.rows-1)|0),cy));if((((dx>0)&&(((this.walls[cy][cx]&2))!==0)))){nx=Math.min(nx,(((cx+1)|0)-Maze.BALL_R));}if((((dx<0)&&(((this.walls[cy][cx]&8))!==0)))){nx=Math.max(nx,(cx+Maze.BALL_R));}if((((dy>0)&&(((this.walls[cy][cx]&4))!==0)))){ny=Math.min(ny,(((cy+1)|0)-Maze.BALL_R));}if((((dy<0)&&(((this.walls[cy][cx]&1))!==0)))){ny=Math.max(ny,(cy+Maze.BALL_R));}nx=Math.max(Maze.BALL_R,Math.min((this.cols-Maze.BALL_R),nx));ny=Math.max(Maze.BALL_R,Math.min((this.rows-Maze.BALL_R),ny));this.ballX=nx;this.ballY=ny;}

constructor(level,r){
this.cols = 0;
this.rows = 0;
this.level = 0;
this.walls = null;
this.ballX = 0.5;
this.ballY = 0.5;
this.solved = false;
{this.level=Math.max(1,level);this.cols=Math.min(16,((7+this.level)|0));this.rows=Math.min(20,((9+this.level)|0));this.walls=J.arr([this.rows,this.cols],0);for(let y=0;(y<this.rows);y++){this.walls[y].fill(15);}this.generate(r);}
}
}
export class Wortle {
static WORDS = ["ABEND","ACHSE","ADLER","AFFEN","AGENT","AHORN","AKTIE","ALARM","ALBUM","ALLEE","ALTER","AMSEL","ANGST","ANKER","ANRUF","APFEL","APRIL","ARENA","ARMUT","AROMA","ASCHE","ASTER","ATLAS","AUGEN","AUTOR","BACKE","BADEN","BANDE","BARKE","BASIS","BAUCH","BAUER","BEERE","BEINE","BELAG","BERGE","BERUF","BESEN","BETON","BEUTE","BIENE","BIRKE","BIRNE","BITTE","BLATT","BLECH","BLICK","BLIND","BLITZ","BLOCK","BLOND","BLUME","BLUSE","BODEN","BOGEN","BOHNE","BONUS","BOOTE","BORKE","BOTEN","BRAND","BRAUN","BRAUT","BREIT","BRETT","BRIEF","BROTE","BRUCH","BRUST","BUCHE","BUCHT","BUDEN","BULLE","BUNTE","BUSSE","CELLO","CHAOS","COACH","COMIC","COUCH","CREME","DACHS","DAMEN","DAMPF","DANKE","DATEN","DATUM","DAUER","DECKE","DEGEN","DEICH","DEKOR","DELLE","DEMUT","DICHT","DIEBE","DIELE","DIESE","DINGE","DISKO","DOCHT","DOGGE","DOLCH","DOLLE","DORNE","DOSEN","DRAHT","DRAMA","DRANG","DRECK","DRILL","DROGE","DRUCK","DUMME","DUMPF","DUNST","DURCH","DURST","EBENE","ECHSE","ECHTE","ECKEN","EHREN","EICHE","EIGEN","EILIG","EIMER","EINEN","EINER","EINES","EINIG","EINST","EISEN","EISIG","EITEL","EITER","FABEL","FADEN","FAHNE","FAHRT","FALKE","FALLE","FALTE","FARBE","FARNE","FASER","FAULE","FAUST","FEDER","FEGEN","FEHDE","FEIGE","FEILE","FEIND","FELGE","FELLE","FERNE","FESTE","FETTE","FEUER","FIGUR","FILET","FILME","FINNE","FIRMA","FISCH","FIXEN","FLACH","FLAUM","FLECK","FLINK","FLIRT","FLORA","FLOTT","FLUCH","FLUSS","FOLGE","FOLIE","FONDS","FORST","FORTE","FORUM","FOTOS","FRAGE","FRANK","FRECH","FREIE","FREMD","FRIST","FROHE","FRONT","FRUST","FUCHS","FUDER","FUGEN","FUHRE","FUNDE","FUNKE","FUROR","GABEL","GAFFE","GALLE","GAMMA","GANGS","GARBE","GARDE","GARNE","GARST","GASSE","GASTE","GATTE","GAUDI","GAULE","GEBET","GEBOT","GECKE","GEHEN","GEHER","GEIGE","GEILE","GEIST","GANZE","GECKO","GEGEN","GEIER","GELBE","GENAU","GENIE","GENRE","GENUG","GERNE","GESTE","GETAN","GICHT","GIFTE","GILDE","HAARE","HABEN","HAFEN","HAFER","HAGEL","HAHNE","HAIEN","HAKEN","HALBE","HALLE","HALLO","HALME","HALTE","HANDY","HANGE","HANSE","HAPPY","HARFE","HARKE","HARTE","HARZE","HASEL","HASEN","HASSE","HASTE","HATTE","HAUBE","HAUCH","HAUPT","HAUSE","HEBEL","HEBEN","HECHT","HECKE","HEERE","HEFTE","HEIDE","HEILE","HEIME","HEIZE","HELDE","HELFE","IDEAL","IDEEN","IDIOM","IDIOT","IDOLE","IDYLL","IGELN","IGLUS","IHNEN","IKONE","ILTIS","IMAGE","IMKER","IMMER","IMMUN","INDEX","INFOS","INNEN","INNER","INNIG","INPUT","INSEL","INTIM","INTRO","IRDEN","IRREN","IRRIG","ISLAM","JACHT","JACKE","JAGEN","JAHRE","JAZZE","JEANS","JEDEM","JEDEN","JEDER","JEDES","JETON","JETZT","JOCHE","JODEL","JOGGE","JOKER","JOLLE","JOPPE","JOULE","JUBEL","JUDEN","JUICE","JUMBO","JUNGE","JUNGS","JUNTA","JUROR","JUWEL","KABEL","KACKA","KAFFE","KAHLE","KAJAK","KAKAO","KAKIS","KALTE","KAMEL","KAMIN","KAMPF","KANAL","KANNE","KANON","KANTE","KANUS","KAPPE","KAPUT","KARAT","KARMA","KARRE","KARTE","KASSE","KASTE","KATER","KATZE","KAUEN","KAUFE","KEBAB","KEFIR","KEGEL","KEHLE","KEHRE","KEILE","KEIME","KEINE","KEKSE","KELCH","KELLE","KENNE","KERBE","KERLE","KERNE","KERZE","KETTE","LABEL","LABEN","LACHE","LACHS","LACKE","LADEN","LAGER","LAHME","LAICH","LAKEN","LAMPE","LANDE","LANGE","LANZE","LAPPE","LARVE","LASCH","LASER","LASSE","LASSO","LASTE","LATEX","LATTE","LAUBE","LAUCH","LAUER","LAUFE","LAUGE","LAUNE","LAUSE","LEBEN","LEBER","LEDER","LEDIG","LEERE","LEFZE","LEGAL","LEGEN","LEGER","LEHEN","LEHNE","LEHRE","LEIBE","LEICH","LEIDE","LEIER","LEIHE","LEIME","LEINE","LEISE","LEIST","LEITE","MACHE","MACHT","MADEN","MAGEN","MAGER","MAGIE","MAHLE","MAHNE","MAHNT","MAIEN","MAIES","MAILE","MAIST","MAKEL","MAKLE","MALEN","MALER","MALES","MALET","MALLE","MALMS","MALST","MALTE","MALUS","MALVE","MALZE","MANEN","MANUS","MAPPE","MARKE","MARKS","MARKT","MARSE","MASKE","MASSE","MASTE","MATEN","MATTE","MATHE","MAUER","MAULE","MAURE","MAUSE","MAYEN"];
static validGuess(g){if((((g===null)||(g.length!==5)))){return false;}for(let c of J.chars(g)){if((((c<65)||(c>90)))){return false;}}return true;}

static evaluate(guess,target){let res=J.arr([5],0);let rest=J.arr([26],0);for(let i=0;(i<5);i++){let g=guess.charCodeAt(i);let t=target.charCodeAt(i);if(((g===t))){res[i]=2;}else {rest[((t-65)|0)]++;}}
for(let i=0;(i<5);i++){if(((res[i]===2))){continue;}let g=guess.charCodeAt(i);if(((rest[((g-65)|0)]>0))){res[i]=1;rest[((g-65)|0)]--;}
}
return res;}

guess(g){if((((this.over||(!Wortle.validGuess(g)))||(this.guesses.length>=6)))){return null;}this.guesses.push(g);let r=Wortle.evaluate(g,this.target);if((J.eq(g,this.target))){this.won=true;this.over=true;}
else {if(((this.guesses.length>=6))){this.over=true;}}return r;}

keyboardState(){let ks=J.arr([26],0);ks.fill(-1);for(let g of this.guesses){let r=Wortle.evaluate(g,this.target);for(let i=0;(i<5);i++){let c=((g.charCodeAt(i)-65)|0);if(((r[i]>ks[c]))){ks[c]=r[i];}}
}
return ks;}

triesLeft(){return ((6-this.guesses.length)|0);}

constructor(){
this.target = null;
this.guesses = [];
this.won = false;
this.over = false;
}
$init0(r){{this.target=Wortle.WORDS[r.nextInt(Wortle.WORDS.length)];}
return this;}
$init1(t){{this.target=t;}
return this;}
}
export class Chess {
static VAL = [0,100,320,330,500,900,20000];
setup(){this.b.fill(0);let back=[4,2,3,5,6,3,2,4];for(let x=0;(x<8);x++){this.b[x]=(-back[x]);this.b[((8+x)|0)]=-1;this.b[((48+x)|0)]=1;this.b[((56+x)|0)]=back[x];}
this.whiteTurn=true;this.castling=15;this.ep=-1;this.halfmove=0;this.hist.length=0;}

static x(s){return (s%8);}

static y(s){return ((s/8)|0);}

static in(x,y){return ((((x>=0)&&(x<8))&&(y>=0))&&(y<8));}

kingSq(white){let k=(white?6:-6);for(let i=0;(i<64);i++){if(((this.b[i]===k))){return i;}}return -1;}

attacked(sq,byWhite){let sx=Chess.x(sq);let sy=Chess.y(sq);let py=(byWhite?((sy+1)|0):((sy-1)|0));for(let dx=-1;(dx<=1);dx+=2){if(((Chess.in(((sx+dx)|0),py)&&(this.b[((((Math.imul(py,8)+sx)|0)+dx)|0)]===((byWhite?1:-1)))))){return true;}}let kn=[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]];for(let d of kn){if(((Chess.in(((sx+d[0])|0),((sy+d[1])|0))&&(this.b[((((Math.imul((((sy+d[1])|0)),8)+sx)|0)+d[0])|0)]===((byWhite?2:-2)))))){return true;}}for(let dy=-1;(dy<=1);dy++){for(let dx=-1;(dx<=1);dx++){if((((dx===0)&&(dy===0)))){continue;}if(((Chess.in(((sx+dx)|0),((sy+dy)|0))&&(this.b[((((Math.imul((((sy+dy)|0)),8)+sx)|0)+dx)|0)]===((byWhite?6:-6)))))){return true;}}
}let diag=[[1,1],[1,-1],[-1,1],[-1,-1]];let straight=[[1,0],[-1,0],[0,1],[0,-1]];for(let d of diag){let cx=((sx+d[0])|0);let cy=((sy+d[1])|0);while((Chess.in(cx,cy))){let p=this.b[((Math.imul(cy,8)+cx)|0)];if(((p!==0))){if((((((p>0))===byWhite)&&(((Math.abs(p)===3)||(Math.abs(p)===5)))))){return true;}break;}
cx+=d[0];cy+=d[1];}
}
for(let d of straight){let cx=((sx+d[0])|0);let cy=((sy+d[1])|0);while((Chess.in(cx,cy))){let p=this.b[((Math.imul(cy,8)+cx)|0)];if(((p!==0))){if((((((p>0))===byWhite)&&(((Math.abs(p)===4)||(Math.abs(p)===5)))))){return true;}break;}
cx+=d[0];cy+=d[1];}
}
return false;}

inCheck(white){let k=this.kingSq(white);return ((k>=0)&&this.attacked(k,(!white)));}

pseudoMoves(white){let ms=[];for(let s=0;(s<64);s++){let p=this.b[s];if((((p===0)||(((p>0))!==white)))){continue;}let sx=Chess.x(s);let sy=Chess.y(s);let a=Math.abs(p);if(((a===1))){let dir=(white?-1:1);let start=(white?6:1);let last=(white?0:7);let one=((s+Math.imul(dir,8))|0);if(((Chess.in(sx,((sy+dir)|0))&&(this.b[one]===0)))){this.addPawn(ms,s,one,(((sy+dir)|0)===last));let two=((s+Math.imul(dir,16))|0);if((((sy===start)&&(this.b[two]===0)))){ms.push([s,two,0]);}}
for(let dx=-1;(dx<=1);dx+=2){let nx=((sx+dx)|0);let ny=((sy+dir)|0);if(((!Chess.in(nx,ny)))){continue;}let t=((Math.imul(ny,8)+nx)|0);if((((this.b[t]!==0)&&(((this.b[t]>0))!==white)))){this.addPawn(ms,s,t,(ny===last));}else {if(((t===this.ep))){ms.push([s,t,0]);}}}
}
else {if((((a===2)||(a===6)))){let ds=((a===2)?[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]:[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]);for(let d of ds){let nx=((sx+d[0])|0);let ny=((sy+d[1])|0);if(((!Chess.in(nx,ny)))){continue;}let t=((Math.imul(ny,8)+nx)|0);if((((this.b[t]===0)||(((this.b[t]>0))!==white)))){ms.push([s,t,0]);}}
if(((a===6))){this.addCastling(ms,white,s);}}
else {let dirs=[];if((((a===3)||(a===5)))){dirs.push([1,1]);dirs.push([1,-1]);dirs.push([-1,1]);dirs.push([-1,-1]);}
if((((a===4)||(a===5)))){dirs.push([1,0]);dirs.push([-1,0]);dirs.push([0,1]);dirs.push([0,-1]);}
for(let d of dirs){let nx=((sx+d[0])|0);let ny=((sy+d[1])|0);while((Chess.in(nx,ny))){let t=((Math.imul(ny,8)+nx)|0);if(((this.b[t]===0))){ms.push([s,t,0]);}else {if(((((this.b[t]>0))!==white))){ms.push([s,t,0]);}break;}
nx+=d[0];ny+=d[1];}
}
}
}}
return ms;}

addPawn(ms,s,t,promo){if((promo)){ms.push([s,t,5]);ms.push([s,t,2]);}
else {ms.push([s,t,0]);}}

addCastling(ms,white,s){let home=(white?60:4);if((((s!==home)||this.inCheck(white)))){return;}let kBit=(white?1:4);let qBit=(white?2:8);if((((((((((this.castling&kBit))!==0)&&(this.b[((home+1)|0)]===0))&&(this.b[((home+2)|0)]===0))&&(this.b[((home+3)|0)]===((white?4:-4))))&&(!this.attacked(((home+1)|0),(!white))))&&(!this.attacked(((home+2)|0),(!white)))))){ms.push([s,((home+2)|0),0]);}if(((((((((((this.castling&qBit))!==0)&&(this.b[((home-1)|0)]===0))&&(this.b[((home-2)|0)]===0))&&(this.b[((home-3)|0)]===0))&&(this.b[((home-4)|0)]===((white?4:-4))))&&(!this.attacked(((home-1)|0),(!white))))&&(!this.attacked(((home-2)|0),(!white)))))){ms.push([s,((home-2)|0),0]);}}

make(m){let from=m[0];let to=m[1];let p=this.b[from];let white=(p>0);let captured=this.b[to];let epCap=((((Math.abs(p)===1)&&(to===this.ep))&&(captured===0))&&(Chess.x(from)!==Chess.x(to)));let capSq=(epCap?((to+((white?8:-8)))|0):to);if((epCap)){captured=this.b[capSq];}this.hist.unshift([from,to,captured,capSq,this.castling,this.ep,this.halfmove,m[2]]);this.halfmove=((((Math.abs(p)===1)||(captured!==0)))?0:((this.halfmove+1)|0));this.ep=-1;if((((Math.abs(p)===1)&&(Math.abs(((to-from)|0))===16)))){this.ep=(((((from+to)|0))/2)|0);}if((epCap)){this.b[capSq]=0;}this.b[to]=((m[2]!==0)?((white?m[2]:(-m[2]))):p);this.b[from]=0;if((((Math.abs(p)===6)&&(Math.abs(((to-from)|0))===2)))){if(((to>from))){this.b[((from+1)|0)]=this.b[((from+3)|0)];this.b[((from+3)|0)]=0;}
else {this.b[((from-1)|0)]=this.b[((from-4)|0)];this.b[((from-4)|0)]=0;}
}
if(((Math.abs(p)===6))){this.castling&=(white?(~3):(~12));}if((((from===63)||(to===63)))){this.castling&=(~1);}if((((from===56)||(to===56)))){this.castling&=(~2);}if((((from===7)||(to===7)))){this.castling&=(~4);}if((((from===0)||(to===0)))){this.castling&=(~8);}this.whiteTurn=(!this.whiteTurn);}

unmake(){let h=this.hist.shift();let from=h[0];let to=h[1];this.whiteTurn=(!this.whiteTurn);let white=this.whiteTurn;let p=this.b[to];if(((h[7]!==0))){p=(white?1:-1);}if((((Math.abs(p)===6)&&(Math.abs(((to-from)|0))===2)))){if(((to>from))){this.b[((from+3)|0)]=this.b[((from+1)|0)];this.b[((from+1)|0)]=0;}
else {this.b[((from-4)|0)]=this.b[((from-1)|0)];this.b[((from-1)|0)]=0;}
}
this.b[from]=p;this.b[to]=0;if(((h[2]!==0))){this.b[h[3]]=h[2];}this.castling=h[4];this.ep=h[5];this.halfmove=h[6];}

legalMoves(white){let out=[];for(let m of this.pseudoMoves(white)){this.make(m);if(((!this.inCheck(white)))){out.push(m);}this.unmake();}
return out;}

legalFrom(sq){let out=[];let p=this.b[sq];if((((p===0)||(((p>0))!==this.whiteTurn)))){return out;}for(let m of this.legalMoves(this.whiteTurn)){if(((m[0]===sq))){out.push(m);}}return out;}

status(){if(((this.legalMoves(this.whiteTurn).length===0))){return (this.inCheck(this.whiteTurn)?((this.whiteTurn?2:1)):3);}if(((this.halfmove>=100))){return 3;}let minors=0;let major=false;for(let p of this.b){let a=Math.abs(p);if(((((a===1)||(a===4))||(a===5)))){major=true;}else {if((((a===2)||(a===3)))){minors++;}}}
if((((!major)&&(minors<=1)))){return 3;}return 0;}

evaluate(){let s=0;for(let i=0;(i<64);i++){let p=this.b[i];if(((p===0))){continue;}let a=Math.abs(p);let v=Chess.VAL[a];let cx=Chess.x(i);let cy=Chess.y(i);let center=(((3-Math.abs((3.5-cx))))+((3-Math.abs((3.5-cy)))));if(((a===1))){v+=Math.imul((((p>0)?(((6-cy)|0)):(((cy-1)|0)))),8);}else {if((((a===2)||(a===3)))){v+=((((center*6)))|0);}else {if(((a===6))){v-=((((center*4)))|0);}}}s+=((p>0)?v:(-v));}
return s;}

search(depth,alpha,beta){if(((this.halfmove>=100))){return 0;}let ms=this.legalMoves(this.whiteTurn);if(((ms.length===0))){return (this.inCheck(this.whiteTurn)?((this.whiteTurn?((-100000-Math.imul(depth,100))|0):((100000+Math.imul(depth,100))|0))):0);}if(((depth===0))){return this.evaluate();}ms.sort((m1,m2)=>(((Chess.VAL[Math.abs(this.b[m2[1]])]-Chess.VAL[Math.abs(this.b[m1[1]])])|0)));if((this.whiteTurn)){let best=(-2147483648);for(let m of ms){this.make(m);best=Math.max(best,this.search(((depth-1)|0),alpha,beta));this.unmake();alpha=Math.max(alpha,best);if(((alpha>=beta))){break;}}
return best;}
let best=2147483647;for(let m of ms){this.make(m);best=Math.min(best,this.search(((depth-1)|0),alpha,beta));this.unmake();beta=Math.min(beta,best);if(((alpha>=beta))){break;}}
return best;}

aiMove(depth,r){let ms=this.legalMoves(this.whiteTurn);if(((ms.length===0))){return null;}if((((depth<=1)&&(r.nextInt(4)===0)))){return ms[r.nextInt(ms.length)];}let white=this.whiteTurn;let bestScore=(white?(-2147483648):2147483647);let best=[];for(let m of ms){this.make(m);let sc=this.search(((depth-1)|0),(((-2147483648)/2)|0),((2147483647/2)|0));this.unmake();if(((white?(sc>bestScore):(sc<bestScore)))){bestScore=sc;best.length=0;best.push(m);}
else {if(((sc===bestScore))){best.push(m);}}}
return best[r.nextInt(best.length)];}

moveCount(){return this.hist.length;}

canUndo(){return (!(this.hist.length===0));}

constructor(){
this.b = J.arr([64],0);
this.whiteTurn = true;
this.castling = 15;
this.ep = -1;
this.halfmove = 0;
this.hist = [];
{this.setup();}
}
}
export class MemoryPairs {
flip(i){if((((((this.won||(i<0))||(i>=this.sym.length))||this.matched[i])||this.open[i]))){return -1;}this.open[i]=true;if(((this.first<0))){this.first=i;return 0;}
this.moves++;let f=this.first;this.first=-1;if(((this.sym[f]===this.sym[i]))){this.matched[f]=this.matched[i]=true;this.found++;if(((this.found===((Math.imul(this.n,this.n)/2)|0)))){this.won=true;}return 1;}
return 2;}

closeUnmatched(){for(let i=0;(i<this.sym.length);i++){if(((!this.matched[i]))){this.open[i]=false;}}this.first=-1;}

pairs(){return ((Math.imul(this.n,this.n)/2)|0);}

constructor(n,r){
this.n = 0;
this.sym = null;
this.open = null;
this.matched = null;
this.moves = 0;
this.found = 0;
this.first = -1;
this.won = false;
{this.n=n;this.sym=J.arr([Math.imul(n,n)],0);this.open=J.arr([Math.imul(n,n)],false);this.matched=J.arr([Math.imul(n,n)],false);let deck=[];for(let i=0;(i<((Math.imul(n,n)/2)|0));i++){deck.push(i);deck.push(i);}
J.shuffle(deck,r);for(let i=0;(i<deck.length);i++){this.sym[i]=deck[i];}}
}
}
export class NumberHunt {
total(){return Math.imul(this.n,this.n);}

tap(idx){if((((this.won||(idx<0))||(idx>=this.cells.length)))){return 0;}let v=this.cells[idx];if(((v<this.next))){return 0;}this.taps++;if(((v===this.next))){this.next++;if(((this.next>this.total()))){this.won=true;}return 1;}
this.errors++;return -1;}

done(idx){return (this.cells[idx]<this.next);}

constructor(n,r){
this.n = 0;
this.cells = null;
this.next = 1;
this.errors = 0;
this.taps = 0;
this.won = false;
{this.n=n;this.cells=J.arr([Math.imul(n,n)],0);for(let i=0;(i<this.cells.length);i++){this.cells[i]=((i+1)|0);}for(let i=((this.cells.length-1)|0);(i>0);i--){let j=r.nextInt(((i+1)|0));let t=this.cells[i];this.cells[i]=this.cells[j];this.cells[j]=t;}
}
}
}
export class TowerDefense {
static W = 10;
static H = 14;
static PATH = [[-1,2],[7,2],[7,6],[2,6],[2,10],[10,10]];
static COST = [50,70,110];
static RANGE = [2.7,2.5,3.3];
static DMG = [14,5,46];
static RATE = [2.0,1.6,0.55];
static TOWER_NAMES = ["Blaster","Frost","Kanone"];
static pathLength(){let L=0;for(let i=1;(i<TowerDefense.PATH.length);i++){L+=Math.hypot((TowerDefense.PATH[i][0]-TowerDefense.PATH[((i-1)|0)][0]),(TowerDefense.PATH[i][1]-TowerDefense.PATH[((i-1)|0)][1]));}return L;}

static posAt(dist){let d=Math.max(0,dist);for(let i=1;(i<TowerDefense.PATH.length);i++){let seg=Math.hypot((TowerDefense.PATH[i][0]-TowerDefense.PATH[((i-1)|0)][0]),(TowerDefense.PATH[i][1]-TowerDefense.PATH[((i-1)|0)][1]));if(((d<=seg))){let t=((seg===0)?0:(d/seg));return [(TowerDefense.PATH[((i-1)|0)][0]+(((TowerDefense.PATH[i][0]-TowerDefense.PATH[((i-1)|0)][0]))*t)),(TowerDefense.PATH[((i-1)|0)][1]+(((TowerDefense.PATH[i][1]-TowerDefense.PATH[((i-1)|0)][1]))*t))];}
d-=seg;}
return TowerDefense.PATH[((TowerDefense.PATH.length-1)|0)].slice();}

isPath(x,y){for(let i=1;(i<TowerDefense.PATH.length);i++){let x1=TowerDefense.PATH[((i-1)|0)][0];let y1=TowerDefense.PATH[((i-1)|0)][1];let x2=TowerDefense.PATH[i][0];let y2=TowerDefense.PATH[i][1];if((((((y1===y2)&&(y===((y1)|0)))&&(x>=Math.min(x1,x2)))&&(x<=Math.max(x1,x2))))){return true;}if((((((x1===x2)&&(x===((x1)|0)))&&(y>=Math.min(y1,y2)))&&(y<=Math.max(y1,y2))))){return true;}}
return false;}

towerAt(x,y){for(let i=0;(i<this.towers.length);i++){if((((this.towers[i][0]===x)&&(this.towers[i][1]===y)))){return i;}}return -1;}

canPlace(x,y,type){return ((((((((((!this.gameOver)&&(type>=0))&&(type<3))&&(x>=0))&&(y>=0))&&(x<TowerDefense.W))&&(y<TowerDefense.H))&&(!this.isPath(x,y)))&&(this.towerAt(x,y)<0))&&(this.money>=TowerDefense.COST[type]));}

place(x,y,type){if(((!this.canPlace(x,y,type)))){return false;}this.money-=TowerDefense.COST[type];this.towers.push([x,y,type,1,TowerDefense.COST[type]]);this.cooldowns.push(0.0);return true;}

upgradeCost(idx){let t=this.towers[idx];return ((t[3]>=3)?-1:((Math.round(((TowerDefense.COST[t[2]]*0.8)*t[3])))|0));}

upgrade(idx){if((((idx<0)||(idx>=this.towers.length)))){return false;}let c=this.upgradeCost(idx);if((((c<0)||(this.money<c)))){return false;}this.money-=c;this.towers[idx][3]++;this.towers[idx][4]+=c;return true;}

sellValue(idx){return ((Math.imul(this.towers[idx][4],7)/10)|0);}

sell(idx){if((((idx<0)||(idx>=this.towers.length)))){return false;}this.money+=this.sellValue(idx);this.towers.splice(idx,1)[0];this.cooldowns.splice(idx,1)[0];return true;}

towerDmg(t){return (TowerDefense.DMG[t[2]]*((1+(0.7*(((t[3]-1)|0))))));}

towerRange(t){return (TowerDefense.RANGE[t[2]]+(0.25*(((t[3]-1)|0))));}

waveCount(w){return ((6+Math.imul(w,2))|0);}

enemyHp(w,kind){let base=(34*Math.pow(1.18,Math.max(0,((w-1)|0))));return ((kind===1)?(base*0.62):((kind===2)?(base*3.4):base));}

startWave(){if(((this.waveActive||this.gameOver))){return false;}this.wave++;this.toSpawn=this.waveCount(this.wave);this.spawnTimer=0;this.waveActive=true;return true;}

spawn(r){let kind=0;let roll=r.nextDouble();if((((this.wave>=3)&&(roll<0.22)))){kind=1;}else {if((((this.wave>=5)&&(roll>0.9)))){kind=2;}}let hp=this.enemyHp(this.wave,kind);let speed=(((0.85+Math.min(0.5,(this.wave*0.03))))*(((kind===1)?1.75:((kind===2)?0.55:1.0))));let reward=((kind===2)?26:((kind===1)?9:7));this.enemies.push([0,hp,hp,speed,0,reward,kind]);}

step(dt,r){if((this.gameOver)){return 0;}this.time+=dt;let killed=0;if(((this.waveActive&&(this.toSpawn>0)))){this.spawnTimer-=dt;let interval=Math.max(0.35,(0.95-(this.wave*0.04)));while((((this.spawnTimer<=0)&&(this.toSpawn>0)))){this.spawn(r);this.toSpawn--;this.spawnTimer+=interval;}
}
let len=TowerDefense.pathLength();for(let i=((this.enemies.length-1)|0);(i>=0);i--){let e=this.enemies[i];let sp=(e[3]*(((this.time<e[4])?0.45:1.0)));e[0]+=(sp*dt);if(((e[0]>=len))){this.enemies.splice(i,1)[0];this.leaked++;this.lives-=((e[6]===2)?3:1);if(((this.lives<=0))){this.lives=0;this.gameOver=true;this.waveActive=false;}
}
}
for(let ti=0;(ti<this.towers.length);ti++){let t=this.towers[ti];let cd=(this.cooldowns[ti]-dt);if(((cd<=0))){let best=null;let bp=null;for(let e of this.enemies){let p=TowerDefense.posAt(e[0]);if((((Math.hypot((p[0]-t[0]),(p[1]-t[1]))<=this.towerRange(t))&&(((best===null)||(e[0]>best[0])))))){best=e;bp=p;}
}
if(((best!==null))){cd=(1.0/TowerDefense.RATE[t[2]]);this.shots.push([t[0],t[1],bp[0],bp[1],t[2],0.14]);if(((t[2]===1))){best[4]=(this.time+1.3);}if(((t[2]===2))){for(let e of this.enemies){let p=TowerDefense.posAt(e[0]);if(((Math.hypot((p[0]-bp[0]),(p[1]-bp[1]))<=1.15))){e[1]-=this.towerDmg(t);}}
}
else {best[1]-=this.towerDmg(t);}}
else {cd=0;}}
this.cooldowns[ti]=cd;}
for(let i=((this.enemies.length-1)|0);(i>=0);i--){let e=this.enemies[i];if(((e[1]<=0))){this.enemies.splice(i,1)[0];this.kills++;killed++;this.money+=((e[5])|0);this.score+=((Math.imul(((e[5])|0),2)+this.wave)|0);}
}
for(let i=((this.shots.length-1)|0);(i>=0);i--){this.shots[i][5]-=dt;if(((this.shots[i][5]<=0))){this.shots.splice(i,1)[0];}}
if(((((this.waveActive&&(this.toSpawn===0))&&(this.enemies.length===0))&&(!this.gameOver)))){this.waveActive=false;let bonus=((22+Math.imul(this.wave,3))|0);this.money+=bonus;this.score+=Math.imul(this.wave,25);}
return killed;}

constructor(){
this.money = 140;
this.lives = 20;
this.wave = 0;
this.score = 0;
this.kills = 0;
this.leaked = 0;
this.waveActive = false;
this.gameOver = false;
this.toSpawn = 0;
this.spawnTimer = 0;
this.time = 0;
this.towers = [];
this.cooldowns = [];
this.enemies = [];
this.shots = [];
{}
}
}
export class Battleship {
static N = 10;
static FLEET = [5,4,3,3,2];
static aiShoot(b,r){let cand=[];let open=[];for(let y=0;(y<Battleship.N);y++){for(let x=0;(x<Battleship.N);x++){if((((b.shot[y][x]&&(b.ship[y][x]>=0))&&(!b.sunk(b.ship[y][x]))))){open.push([x,y]);}}}if(((open.length>=2))){for(let a of open){for(let c of open){if((((a[1]===c[1])&&(Math.abs(((a[0]-c[0])|0))===1)))){let y=a[1];let minx=Math.min(a[0],c[0]);let maxx=Math.max(a[0],c[0]);while(((((minx>0)&&b.shot[y][((minx-1)|0)])&&(b.ship[y][((minx-1)|0)]>=0)))){minx--;}while(((((maxx<((Battleship.N-1)|0))&&b.shot[y][((maxx+1)|0)])&&(b.ship[y][((maxx+1)|0)]>=0)))){maxx++;}if((((minx>0)&&(!b.shot[y][((minx-1)|0)])))){cand.push([((minx-1)|0),y]);}if((((maxx<((Battleship.N-1)|0))&&(!b.shot[y][((maxx+1)|0)])))){cand.push([((maxx+1)|0),y]);}}
if((((a[0]===c[0])&&(Math.abs(((a[1]-c[1])|0))===1)))){let x=a[0];let miny=Math.min(a[1],c[1]);let maxy=Math.max(a[1],c[1]);while(((((miny>0)&&b.shot[((miny-1)|0)][x])&&(b.ship[((miny-1)|0)][x]>=0)))){miny--;}while(((((maxy<((Battleship.N-1)|0))&&b.shot[((maxy+1)|0)][x])&&(b.ship[((maxy+1)|0)][x]>=0)))){maxy++;}if((((miny>0)&&(!b.shot[((miny-1)|0)][x])))){cand.push([x,((miny-1)|0)]);}if((((maxy<((Battleship.N-1)|0))&&(!b.shot[((maxy+1)|0)][x])))){cand.push([x,((maxy+1)|0)]);}}
}
}}
if((((cand.length===0)&&(!(open.length===0))))){let dirs=[[1,0],[-1,0],[0,1],[0,-1]];for(let a of open){for(let d of dirs){let nx=((a[0]+d[0])|0);let ny=((a[1]+d[1])|0);if(((((((nx>=0)&&(ny>=0))&&(nx<Battleship.N))&&(ny<Battleship.N))&&(!b.shot[ny][nx])))){cand.push([nx,ny]);}}
}}
if(((cand.length===0))){for(let y=0;(y<Battleship.N);y++){for(let x=0;(x<Battleship.N);x++){if((((!b.shot[y][x])&&(((((x+y)|0))%2)===0)))){cand.push([x,y]);}}}}
if(((cand.length===0))){for(let y=0;(y<Battleship.N);y++){for(let x=0;(x<Battleship.N);x++){if(((!b.shot[y][x]))){cand.push([x,y]);}}}}if(((cand.length===0))){return [-1,-1,3];}let c=cand[r.nextInt(cand.length)];return [c[0],c[1],b.shoot(c[0],c[1])];}

constructor(){
{}
}
}
export class Battleship$Board {
canPlace(idx,x,y,horiz){let len=Battleship.FLEET[idx];for(let i=0;(i<len);i++){let cx=(horiz?((x+i)|0):x);let cy=(horiz?y:((y+i)|0));if((((((cx<0)||(cy<0))||(cx>=Battleship.N))||(cy>=Battleship.N)))){return false;}for(let dy=-1;(dy<=1);dy++){for(let dx=-1;(dx<=1);dx++){let nx=((cx+dx)|0);let ny=((cy+dy)|0);if(((((((nx>=0)&&(ny>=0))&&(nx<Battleship.N))&&(ny<Battleship.N))&&(this.ship[ny][nx]>=0)))){return false;}}
}}
return true;}

place(idx,x,y,horiz){if(((!this.canPlace(idx,x,y,horiz)))){return false;}for(let i=0;(i<Battleship.FLEET[idx]);i++){this.ship[(horiz?y:((y+i)|0))][(horiz?((x+i)|0):x)]=idx;}return true;}

clear(){for(let row of this.ship){row.fill(-1);}for(let row of this.shot){row.fill(false);}this.hits.fill(0);this.shotsFired=0;}

autoPlace(r){this.clear();for(let idx=0;(idx<Battleship.FLEET.length);idx++){let ok=false;let guard=0;while((((!ok)&&(guard++<5000)))){ok=this.place(idx,r.nextInt(Battleship.N),r.nextInt(Battleship.N),r.nextBoolean());}if(((!ok))){this.autoPlace(r);return;}
}
}

placed(idx){for(let row of this.ship){for(let v of row){if(((v===idx))){return true;}}}return false;}

allPlaced(){for(let i=0;(i<Battleship.FLEET.length);i++){if(((!this.placed(i)))){return false;}}return true;}

sunk(idx){return (this.hits[idx]>=Battleship.FLEET[idx]);}

remaining(){let c=0;for(let i=0;(i<Battleship.FLEET.length);i++){if(((!this.sunk(i)))){c++;}}return c;}

allSunk(){return (this.remaining()===0);}

shoot(x,y){if(((((((x<0)||(y<0))||(x>=Battleship.N))||(y>=Battleship.N))||this.shot[y][x]))){return 3;}this.shot[y][x]=true;this.shotsFired++;let id=this.ship[y][x];if(((id<0))){return 0;}this.hits[id]++;if((this.sunk(id))){for(let cy=0;(cy<Battleship.N);cy++){for(let cx=0;(cx<Battleship.N);cx++){if(((this.ship[cy][cx]===id))){for(let dy=-1;(dy<=1);dy++){for(let dx=-1;(dx<=1);dx++){let nx=((cx+dx)|0);let ny=((cy+dy)|0);if((((((nx>=0)&&(ny>=0))&&(nx<Battleship.N))&&(ny<Battleship.N)))){this.shot[ny][nx]=true;}}
}}}}return 2;}
return 1;}

constructor(){
this.ship = J.arr([Battleship.N,Battleship.N],0);
this.shot = J.arr([Battleship.N,Battleship.N],false);
this.hits = J.arr([Battleship.FLEET.length],0);
this.shotsFired = 0;
{for(let row of this.ship){row.fill(-1);}}
}
}
export class Bubble {
static COLS = 10;
static ROWS = 15;
static DANGER = 12;
palette(){return Math.min(6,((4+(((((this.level-1)|0))/2)|0))|0));}

newLevel(){for(let row of this.b){row.fill(-1);}let rows=Math.min(8,((5+this.level)|0));for(let y=0;(y<rows);y++){for(let x=0;(x<Bubble.COLS);x++){this.b[y][x]=this.rnd.nextInt(this.palette());}}this.parity=0;this.shots=0;this.flying=false;this.over=false;this.current=this.rnd.nextInt(this.palette());this.next=this.rnd.nextInt(this.palette());}

centerX(x,y){return ((x+0.5)+((((((y+this.parity)|0))%2))*0.5));}

centerY(y){return ((y*0.866)+0.5);}

shooterX(){return (((Bubble.COLS+0.5))/2.0);}

shooterY(){return ((Bubble.ROWS*0.866)+1.1);}

neighbors(x,y){let out=[];for(let ny=Math.max(0,((y-1)|0));(ny<=Math.min(((Bubble.ROWS-1)|0),((y+1)|0)));ny++){for(let nx=Math.max(0,((x-1)|0));(nx<=Math.min(((Bubble.COLS-1)|0),((x+1)|0)));nx++){if((((nx===x)&&(ny===y)))){continue;}if(((Math.hypot((this.centerX(nx,ny)-this.centerX(x,y)),(this.centerY(ny)-this.centerY(y)))<1.1))){out.push([nx,ny]);}}
}return out;}

shoot(angleDeg){if(((this.over||this.flying))){return false;}let a=((Math.max(-72,Math.min(72,angleDeg))*Math.PI)/180.0);this.bx=this.shooterX();this.by=this.shooterY();this.vx=(Math.sin(a)*15);this.vy=((-Math.cos(a))*15);this.flying=true;return true;}

step(dt){if(((this.over||(!this.flying)))){return 0;}let steps=Math.max(1,((Math.ceil((dt/0.004)))|0));let h=(dt/steps);for(let s=0;(s<steps);s++){this.bx+=(this.vx*h);this.by+=(this.vy*h);if(((this.bx<0.5))){this.bx=0.5;this.vx=Math.abs(this.vx);}
if(((this.bx>Bubble.COLS))){this.bx=Bubble.COLS;this.vx=(-Math.abs(this.vx));}
let hit=(this.by<=0.5);if(((!hit))){for(let y=0;((y<Bubble.ROWS)&&(!hit));y++){for(let x=0;(x<Bubble.COLS);x++){if((((this.b[y][x]>=0)&&(Math.hypot((this.centerX(x,y)-this.bx),(this.centerY(y)-this.by))<0.92)))){hit=true;break;}
}}}if((hit)){return this.land();}}
return 0;}

land(){this.flying=false;let bestX=-1;let bestY=-1;let bd=1.0E9;for(let y=0;(y<Bubble.ROWS);y++){for(let x=0;(x<Bubble.COLS);x++){if(((this.b[y][x]>=0))){continue;}let anchor=(y===0);if(((!anchor))){for(let nb of this.neighbors(x,y)){if(((this.b[nb[1]][nb[0]]>=0))){anchor=true;break;}
}}if(((!anchor))){continue;}let d=Math.hypot((this.centerX(x,y)-this.bx),(this.centerY(y)-this.by));if(((d<bd))){bd=d;bestX=x;bestY=y;}
}
}if(((bestX<0))){this.over=true;return 4;}
this.b[bestY][bestX]=this.current;let popped=this.resolve(bestX,bestY);this.current=this.next;this.next=this.pickColor();this.shots++;if((this.boardEmpty())){this.score+=((300+Math.imul(this.level,100))|0);this.level++;this.newLevel();return 3;}
if((((this.shots%6)===0))){this.pushRow();}for(let x=0;(x<Bubble.COLS);x++){for(let y=Bubble.DANGER;(y<Bubble.ROWS);y++){if(((this.b[y][x]>=0))){this.over=true;return 4;}
}}return ((popped>0)?2:1);}

resolve(x,y){let color=this.b[y][x];if(((color<0))){return 0;}let group=this.flood(x,y,color);if(((group.length<3))){return 0;}for(let c of group){this.b[c[1]][c[0]]=-1;}this.score+=Math.imul(group.length,10);let dropped=this.dropFloating();this.score+=Math.imul(dropped,20);return ((group.length+dropped)|0);}

flood(x,y,color){let out=[];let seen=J.arr([Bubble.ROWS,Bubble.COLS],false);let q=[];q.push([x,y]);seen[y][x]=true;while(((!(q.length===0)))){let c=(q.shift()??null);out.push(c);for(let nb of this.neighbors(c[0],c[1])){if((((!seen[nb[1]][nb[0]])&&(this.b[nb[1]][nb[0]]===color)))){seen[nb[1]][nb[0]]=true;q.push(nb);}
}}
return out;}

dropFloating(){let keep=J.arr([Bubble.ROWS,Bubble.COLS],false);let q=[];for(let x=0;(x<Bubble.COLS);x++){if(((this.b[0][x]>=0))){keep[0][x]=true;q.push([x,0]);}
}while(((!(q.length===0)))){let c=(q.shift()??null);for(let nb of this.neighbors(c[0],c[1])){if((((!keep[nb[1]][nb[0]])&&(this.b[nb[1]][nb[0]]>=0)))){keep[nb[1]][nb[0]]=true;q.push(nb);}
}}
let dropped=0;for(let y=0;(y<Bubble.ROWS);y++){for(let x=0;(x<Bubble.COLS);x++){if((((this.b[y][x]>=0)&&(!keep[y][x])))){this.b[y][x]=-1;dropped++;}
}}return dropped;}

pushRow(){for(let y=((Bubble.ROWS-1)|0);(y>0);y--){this.b[y]=this.b[((y-1)|0)].slice();}for(let x=0;(x<Bubble.COLS);x++){this.b[0][x]=this.rnd.nextInt(this.palette());}this.parity^=1;}

boardEmpty(){for(let row of this.b){for(let v of row){if(((v>=0))){return false;}}}return true;}

pickColor(){let present=[];for(let row of this.b){for(let v of row){if((((v>=0)&&(!present.includes(v))))){present.push(v);}}}if(((present.length===0))){return this.rnd.nextInt(this.palette());}return present[this.rnd.nextInt(present.length)];}

constructor(r){
this.b = J.arr([Bubble.ROWS,Bubble.COLS],0);
this.score = 0;
this.level = 1;
this.shots = 0;
this.current = 0;
this.next = 0;
this.parity = 0;
this.over = false;
this.flying = false;
this.bx = 0;
this.by = 0;
this.vx = 0;
this.vy = 0;
this.rnd = null;
{this.rnd=r;this.newLevel();}
}
}
export class Pinball {
static W = 10;
static H = 16;
static LANE_X = 9;
static GRAV = 9.5;
static BALL_R = 0.28;
static FLIP_Y = 14.7;
static FLIP_LEN = 1.55;
static LEFT_PIVOT = 2.9;
static RIGHT_PIVOT = 6.1;
static REST = 0.52;
static ACTIVE = (-0.62);
static BUMPERS = [[3.0,4.6,0.78],[5.2,3.3,0.78],[7.2,4.6,0.78]];
static TARGETS = [[1.7,7.0],[7.8,7.0],[4.6,8.6]];
static WALLS = [[0,0,10,0],[0,0,0,13.0],[10,0,10,16],[Pinball.LANE_X,3.4,Pinball.LANE_X,16],[0,12.6,2.35,14.35],[Pinball.LANE_X,12.6,6.65,14.35],[1.15,10.6,2.35,12.05],[7.85,10.6,6.65,12.05]];
resetBall(){this.bx=9.5;this.by=15.35;this.vx=0;this.vy=0;this.waiting=true;this.stillTime=0;this.targetLit.fill(false);}

launch(power){if((((!this.waiting)||this.over))){return false;}let p=Math.max(0,Math.min(1,power));this.vy=(-((12.5+(7.0*p))));this.vx=0;this.waiting=false;this.lastEvent=6;return true;}

setFlippers(left,right){this.leftUp=left;this.rightUp=right;}

flipperTip(left){let a=(left?this.leftAngle:this.rightAngle);let px=(left?Pinball.LEFT_PIVOT:Pinball.RIGHT_PIVOT);return [(px+(Math.cos(a)*Pinball.FLIP_LEN)),(Pinball.FLIP_Y+(Math.sin(a)*Pinball.FLIP_LEN))];}

step(dt){if((this.over)){return;}this.lastEvent=0;let lTarget=(this.leftUp?Pinball.ACTIVE:Pinball.REST);let rTarget=(this.rightUp?(Math.PI-Pinball.ACTIVE):(Math.PI-Pinball.REST));this.leftAngle=Pinball.approach(this.leftAngle,lTarget,(((this.leftUp?26:14))*dt));this.rightAngle=Pinball.approach(this.rightAngle,rTarget,(((this.rightUp?26:14))*dt));for(let i=0;(i<this.bumperFlash.length);i++){this.bumperFlash[i]=Math.max(0,(this.bumperFlash[i]-dt));}this.targetCooldown=Math.max(0,(this.targetCooldown-dt));if((this.waiting)){return;}let steps=Math.max(1,((Math.ceil((dt/0.004)))|0));let h=(dt/steps);for(let s=0;(s<steps);s++){this.vy+=(Pinball.GRAV*h);let sp=Math.hypot(this.vx,this.vy);if(((sp>26))){this.vx*=(26/sp);this.vy*=(26/sp);}
this.bx+=(this.vx*h);this.by+=(this.vy*h);if(((((this.bx>Pinball.LANE_X)&&(this.by<1.5))&&(this.vy<0)))){this.vx=Math.min(this.vx,(-5.5));}for(let wi=0;(wi<Pinball.WALLS.length);wi++){let w=Pinball.WALLS[wi];if((this.hitSegment(w[0],w[1],w[2],w[3],0.45))){if((((wi>=6)&&(this.lastEvent===0)))){this.score+=50;this.slingHits++;this.lastEvent=3;this.vx+=(((this.bx<4.5)?2.2:(-2.2)));this.vy=Math.min(this.vy,(-2.5));}
}
}
this.hitFlipper(true);this.hitFlipper(false);for(let i=0;(i<Pinball.BUMPERS.length);i++){let dx=(this.bx-Pinball.BUMPERS[i][0]);let dy=(this.by-Pinball.BUMPERS[i][1]);let d=Math.hypot(dx,dy);let min=(Pinball.BUMPERS[i][2]+Pinball.BALL_R);if((((d<min)&&(d>1.0E-6)))){let nx=(dx/d);let ny=(dy/d);this.bx=(Pinball.BUMPERS[i][0]+(nx*min));this.by=(Pinball.BUMPERS[i][1]+(ny*min));let dot=((this.vx*nx)+(this.vy*ny));if(((dot<0))){this.vx-=((2*dot)*nx);this.vy-=((2*dot)*ny);}
let out=Math.hypot(this.vx,this.vy);if(((out<9))){this.vx=(nx*9);this.vy=(ny*9);}
if(((this.bumperFlash[i]<=0))){this.score+=100;this.bumperHits++;this.lastEvent=1;}
this.bumperFlash[i]=0.25;}
}
for(let i=0;(i<Pinball.TARGETS.length);i++){if(((this.targetLit[i]||(this.targetCooldown>0)))){continue;}let dx=(this.bx-Pinball.TARGETS[i][0]);let dy=(this.by-Pinball.TARGETS[i][1]);if(((Math.hypot(dx,dy)<(0.38+Pinball.BALL_R)))){this.targetLit[i]=true;this.score+=250;this.targetHits++;this.lastEvent=2;this.targetCooldown=0.4;let d=Math.max(0.01,Math.hypot(dx,dy));this.vx=((dx/d)*7);this.vy=(((dy/d)*7)-2);if((((this.targetLit[0]&&this.targetLit[1])&&this.targetLit[2]))){this.score+=1000;this.bonusCount++;this.lastEvent=5;this.targetLit.fill(false);}
}
}
if(((((this.bx>(Pinball.LANE_X+0.1))&&(this.by>15.1))&&(this.vy>0)))){this.resetBall();return;}
if(((this.by>(Pinball.H+0.6)))){this.lives--;this.lastEvent=4;if(((this.lives<=0))){this.over=true;this.waiting=false;}
else {this.resetBall();}return;}
if(((this.bx<Pinball.BALL_R))){this.bx=Pinball.BALL_R;this.vx=(Math.abs(this.vx)*0.6);}
if(((this.bx>(Pinball.W-Pinball.BALL_R)))){this.bx=(Pinball.W-Pinball.BALL_R);this.vx=((-Math.abs(this.vx))*0.6);}
if(((this.by<Pinball.BALL_R))){this.by=Pinball.BALL_R;this.vy=(Math.abs(this.vy)*0.6);}
}
if(((((Math.hypot(this.vx,this.vy)<0.6)&&(this.bx<Pinball.LANE_X))&&(this.by<(Pinball.FLIP_Y-0.6))))){this.stillTime+=dt;if(((this.stillTime>2.0))){this.vy=-6;this.vx+=(((this.bx<4.5)?2:-2));this.stillTime=0;}
}
else {this.stillTime=0;}}

static approach(cur,target,maxStep){if(((cur<target))){return Math.min(target,(cur+maxStep));}return Math.max(target,(cur-maxStep));}

hitSegment(x1,y1,x2,y2,rest){let dx=(x2-x1);let dy=(y2-y1);let len2=((dx*dx)+(dy*dy));let t=((len2===0)?0:((((((this.bx-x1))*dx)+(((this.by-y1))*dy)))/len2));t=Math.max(0,Math.min(1,t));let cx=(x1+(t*dx));let cy=(y1+(t*dy));let ox=(this.bx-cx);let oy=(this.by-cy);let d=Math.hypot(ox,oy);if((((d>=Pinball.BALL_R)||(d<1.0E-9)))){return false;}let nx=(ox/d);let ny=(oy/d);this.bx=(cx+(nx*Pinball.BALL_R));this.by=(cy+(ny*Pinball.BALL_R));let dot=((this.vx*nx)+(this.vy*ny));if(((dot<0))){this.vx-=((((1+rest))*dot)*nx);this.vy-=((((1+rest))*dot)*ny);}
return true;}

hitFlipper(left){let px=(left?Pinball.LEFT_PIVOT:Pinball.RIGHT_PIVOT);let tip=this.flipperTip(left);let prevVx=this.vx;let prevVy=this.vy;if(((!this.hitSegment(px,Pinball.FLIP_Y,tip[0],tip[1],0.35)))){return;}let flipping=(left?this.leftUp:this.rightUp);if((((flipping&&(prevVy>-4))&&(this.by<(Pinball.FLIP_Y+0.4))))){let along=Math.max(0,Math.min(1,(Math.hypot((this.bx-px),(this.by-Pinball.FLIP_Y))/Pinball.FLIP_LEN)));this.vy=(-((10.5+(4.5*along))));this.vx=((((left?1:-1))*((along-0.35)))*7.0);this.lastEvent=((this.lastEvent===0)?7:this.lastEvent);}
}

constructor(){
this.bx = 0;
this.by = 0;
this.vx = 0;
this.vy = 0;
this.score = 0;
this.lives = 3;
this.bumperHits = 0;
this.targetHits = 0;
this.slingHits = 0;
this.bonusCount = 0;
this.waiting = true;
this.over = false;
this.leftUp = false;
this.rightUp = false;
this.leftAngle = Pinball.REST;
this.rightAngle = (Math.PI-Pinball.REST);
this.bumperFlash = J.arr([Pinball.BUMPERS.length],0);
this.targetLit = J.arr([Pinball.TARGETS.length],false);
this.lastEvent = 0;
this.stillTime = 0;
this.targetCooldown = 0;
{this.resetBall();}
}
}
export class Wortsuche {
static THEMES = ["Tiere","Essen & Trinken","Natur","Sport","Stadt & Land"];
static POOLS = [["HUND","KATZE","PFERD","VOGEL","FISCH","MAUS","LOEWE","TIGER","ZEBRA","PANDA","WOLF","FUCHS","HASE","ENTE","BIENE","SCHAF","ZIEGE","AFFE","ELEFANT","GIRAFFE"],["BROT","KAESE","APFEL","BIRNE","TRAUBE","KUCHEN","PIZZA","NUDELN","SALAT","SUPPE","MILCH","KAFFEE","TEE","HONIG","BUTTER","EIER","REIS","FISCH","OBST","GEMUESE"],["BAUM","BLUME","WALD","FLUSS","BERG","SEE","SONNE","MOND","STERN","REGEN","SCHNEE","WIND","WOLKE","WIESE","STEIN","SAND","MEER","INSEL","FEUER","ERDE"],["FUSSBALL","TENNIS","LAUFEN","RADFAHREN","SCHWIMMEN","BOXEN","GOLF","SKI","TURNEN","REITEN","KLETTERN","RUDERN","SEGELN","TANZEN","JUDO","HANDBALL","VOLLEYBALL","EISHOCKEY","SPRINGEN","WERFEN"],["BERLIN","HAMBURG","MUENCHEN","KOELN","DRESDEN","LEIPZIG","STUTTGART","BREMEN","ESSEN","BONN","MAINZ","KASSEL","ERFURT","ROSTOCK","KIEL","LUEBECK","GOETTINGEN","WUERZBURG","FREIBURG","AACHEN"]];
static FILLER = "EEEEEEEEENNNNNNIIIIIIISSSSSRRRRRAAAAATTTTDDUUUULLCCGGMMBBHHFFWWKKZZPPVVJYXQ";
place(w,rnd){let dirs=((this.diff===0)?[[1,0],[0,1]]:((this.diff===1)?[[1,0],[0,1],[1,1],[1,-1]]:[[1,0],[0,1],[1,1],[1,-1],[-1,0],[0,-1],[-1,-1],[-1,1]]));for(let t=0;(t<300);t++){let d=dirs[rnd.nextInt(dirs.length)];let x=rnd.nextInt(this.n);let y=rnd.nextInt(this.n);let ex=((x+Math.imul(d[0],(((w.length-1)|0))))|0);let ey=((y+Math.imul(d[1],(((w.length-1)|0))))|0);if((((((ex<0)||(ex>=this.n))||(ey<0))||(ey>=this.n)))){continue;}let ok=true;for(let i=0;(i<w.length);i++){let c=this.grid[((y+Math.imul(d[1],i))|0)][((x+Math.imul(d[0],i))|0)];if((((c!==0)&&(c!==w.charCodeAt(i))))){ok=false;break;}
}
if(((!ok))){continue;}for(let i=0;(i<w.length);i++){this.grid[((y+Math.imul(d[1],i))|0)][((x+Math.imul(d[0],i))|0)]=w.charCodeAt(i);}this.placements.push([x,y,d[0],d[1]]);return true;}
return false;}

selectionCells(x0,y0,x1,y1){let out=[];let dx=((x1-x0)|0);let dy=((y1-y0)|0);if(((((dx!==0)&&(dy!==0))&&(Math.abs(dx)!==Math.abs(dy))))){return out;}let steps=Math.max(Math.abs(dx),Math.abs(dy));let sx=J.Integer_signum(dx);let sy=J.Integer_signum(dy);for(let i=0;(i<=steps);i++){let x=((x0+Math.imul(sx,i))|0);let y=((y0+Math.imul(sy,i))|0);if((((((x<0)||(x>=this.n))||(y<0))||(y>=this.n)))){return [];}out.push([x,y]);}
return out;}

wordAt(x,y,dx,dy,len){let sb=new J.StringBuilder();for(let i=0;(i<len);i++){let cx=((x+Math.imul(dx,i))|0);let cy=((y+Math.imul(dy,i))|0);if((((((cx<0)||(cx>=this.n))||(cy<0))||(cy>=this.n)))){return "";}sb.append(String.fromCharCode(this.grid[cy][cx]));}
return sb.toString();}

trySelect(x0,y0,x1,y1){let cells=this.selectionCells(x0,y0,x1,y1);if(((cells.length<3))){return -1;}let sb=new J.StringBuilder();for(let c of cells){sb.append(String.fromCharCode(this.grid[c[1]][c[0]]));}let sel=sb.toString();let rev=new J.StringBuilder(sel).reverse().toString();for(let i=0;(i<this.words.length);i++){if(((this.found[i]||(this.words[i].length!==sel.length)))){continue;}if(((J.eq(this.words[i],sel)||J.eq(this.words[i],rev)))){this.found[i]=true;for(let c of cells){this.foundCell[c[1]][c[0]]=true;}return i;}
}
return -1;}

foundCount(){let c=0;for(let f of this.found){if((f)){c++;}}return c;}

won(){return ((this.foundCount()===this.words.length)&&(!(this.words.length===0)));}

hintIndex(){for(let i=0;(i<this.found.length);i++){if(((!this.found[i]))){return i;}}return -1;}

constructor(diff,rnd){
this.diff = 0;
this.n = 0;
this.grid = null;
this.foundCell = null;
this.theme = null;
this.words = [];
this.placements = [];
this.found = null;
{this.diff=Math.max(0,Math.min(2,diff));this.n=((this.diff===0)?8:((this.diff===1)?10:12));let want=((this.diff===0)?6:((this.diff===1)?8:10));let ti=rnd.nextInt(Wortsuche.POOLS.length);this.theme=Wortsuche.THEMES[ti];let pool=[];for(let w of Wortsuche.POOLS[ti]){if(((w.length<=this.n))){pool.push(w);}}this.grid=J.arr([this.n,this.n],0);this.foundCell=J.arr([this.n,this.n],false);for(let attempt=0;((attempt<200)&&(this.words.length<want));attempt++){this.words.length=0;this.placements.length=0;for(let row of this.grid){row.fill(((0)&65535));}let shuffled=[...pool];J.shuffle(shuffled,rnd);for(let w of shuffled){if(((this.words.length>=want))){break;}if((this.place(w,rnd))){this.words.push(w);}
}
}
for(let y=0;(y<this.n);y++){for(let x=0;(x<this.n);x++){if(((this.grid[y][x]===0))){this.grid[y][x]=Wortsuche.FILLER.charCodeAt(rnd.nextInt(Wortsuche.FILLER.length));}}}this.found=J.arr([this.words.length],false);}
}
}
export class Achievements {
static NAMES = ["Flipper-Novize","Flipper-Profi","Flipper-Legende","Wortfinder","Wortjaeger","Wort-Meister","Stammgast","Arcade-Dauerbrenner","Marathon-Spieler","Entdecker","Sammler","Komplettist"];
static DESCS = ["1.000 Punkte bei Pinball","5.000 Punkte bei Pinball","15.000 Punkte bei Pinball","1 Wortsuche geloest","5 Wortsuchen geloest","15 Wortsuchen geloest","10 Partien gespielt","50 Partien gespielt","150 Partien gespielt","10 Spiele ausprobiert","20 Spiele ausprobiert","Alle 36 Spiele ausprobiert"];
static TARGETS = [1000,5000,15000,1,5,15,10,50,150,10,20,36];
static progress(pinballBest,wortsucheWins,gamesPlayed,distinctPlayed){return [pinballBest,pinballBest,pinballBest,wortsucheWins,wortsucheWins,wortsucheWins,gamesPlayed,gamesPlayed,gamesPlayed,distinctPlayed,distinctPlayed,distinctPlayed];}

static unlocked(pinballBest,wortsucheWins,gamesPlayed,distinctPlayed){let p=Achievements.progress(pinballBest,wortsucheWins,gamesPlayed,distinctPlayed);let u=J.arr([Achievements.TARGETS.length],false);for(let i=0;(i<u.length);i++){u[i]=(p[i]>=Achievements.TARGETS[i]);}return u;}

constructor(){
{}
}
}
export class HubOrder {
static order(n,fav,recent){let out=[];let used=J.arr([n],false);if(((recent!==null))){for(let i of recent){if((((((((i>=0)&&(i<n))&&(fav!==null))&&(i<fav.length))&&fav[i])&&(!used[i])))){out.push(i);used[i]=true;}
}}for(let i=0;(i<n);i++){if((((((fav!==null)&&(i<fav.length))&&fav[i])&&(!used[i])))){out.push(i);used[i]=true;}
}if(((recent!==null))){for(let i of recent){if(((((i>=0)&&(i<n))&&(!used[i])))){out.push(i);used[i]=true;}
}}for(let i=0;(i<n);i++){if(((!used[i]))){out.push(i);used[i]=true;}
}let r=J.arr([out.length],0);for(let i=0;(i<r.length);i++){r[i]=out[i];}return r;}

static pushRecent(recent,idx,max){let out=[];out.push(idx);if(((recent!==null))){for(let i of recent){if((((i!==idx)&&(out.length<max)))){out.push(i);}}}let r=J.arr([out.length],0);for(let i=0;(i<r.length);i++){r[i]=out[i];}return r;}

constructor(){
{}
}
}
export class Synth {
static RATE = 22050;
static tone(f0,f1,ms,square,vol){let n=Math.max(1,((Math.imul(Synth.RATE,ms)/1000)|0));let out=J.arr([n],0);let phase=0;for(let i=0;(i<n);i++){let t=((i)/n);let f=(f0+(((f1-f0))*t));phase+=(((2*Math.PI)*f)/Synth.RATE);let v=Math.sin(phase);if((square)){v=(((v*0.75)+(Math.sin((phase*3))*0.18))+(Math.sin((phase*5))*0.07));}let env=((Math.min(1,(i/((Synth.RATE*0.005))))*((1-t)))*((1-t)));out[i]=((Math.max(-32767,Math.min(32767,(((v*env)*vol)*32767))))<<16>>16);}
return out;}

static seq(freqs,msEach,square,vol){let total=0;let parts=J.arr([freqs.length],null);for(let i=0;(i<freqs.length);i++){parts[i]=Synth.tone(freqs[i],freqs[i],msEach,square,vol);total+=parts[i].length;}
let out=J.arr([total],0);let pos=0;for(let p of parts){J.System_arraycopy(p,0,out,pos,p.length);pos+=p.length;}
return out;}

static chord(freqs,ms,vol){let n=Math.max(1,((Math.imul(Synth.RATE,ms)/1000)|0));let out=J.arr([n],0);let phase=J.arr([freqs.length],0);for(let i=0;(i<n);i++){let t=((i)/n);let v=0;for(let k=0;(k<freqs.length);k++){phase[k]+=(((2*Math.PI)*freqs[k])/Synth.RATE);v+=(Math.sin(phase[k])+(0.25*Math.sin((phase[k]*2))));}
v/=(Math.max(1,freqs.length)*1.25);let env=(Math.min(1,(i/((Synth.RATE*0.01))))*Math.pow((1-t),1.4));out[i]=((Math.max(-32767,Math.min(32767,(((v*env)*vol)*32767))))<<16>>16);}
return out;}

static fanfare(){let parts=[Synth.chord([523,659],150,0.75),Synth.chord([587,740],150,0.75),Synth.chord([659,784,988],190,0.8),Synth.chord([784,988,1175,1568],420,0.85)];let total=0;for(let q of parts){total+=q.length;}let out=J.arr([total],0);let pos=0;for(let q of parts){J.System_arraycopy(q,0,out,pos,q.length);pos+=q.length;}
return out;}

static combo(level){let scale=[523,587,659,784,880,1046,1175,1318];let idx=Math.max(0,Math.min(((scale.length-1)|0),level));return Synth.chord([scale[idx],(scale[idx]*1.5)],130,0.65);}

constructor(){
{}
}
}
export class Design {
static GAME_COUNT = 36;
static COVER_MOTIFS = J.arr([Design.GAME_COUNT],0);
static {for(let i=0;(i<Design.GAME_COUNT);i++){Design.COVER_MOTIFS[i]=(i%8);}}

static coverName(i){return J.format("cover_%02d",Math.max(0,Math.min(((Design.GAME_COUNT-1)|0),i)));}

static stars(score,target){if(((target<=0))){return ((score>0)?2:1);}let r=((score)/target);return ((r>=1.0)?3:(((r>=0.55)?2:1)));}

static isWinTitle(t){if(((t===null))){return false;}let s=t.toLowerCase();return ((((((((s.includes("gewinn")||s.includes("sieg"))||s.includes("geschafft"))||s.includes("gelöst"))||s.includes("geloest"))||s.includes("ziel erreicht"))||s.includes("gratulation"))||s.includes("🎉"))||s.includes("🏆"));}

static progressPermille(value,from,to){if(((to<=from))){return 1000;}let v=((Math.round((((((value-from)|0))*1000.0)/(((to-from)|0)))))|0);return Math.max(0,Math.min(1000,v));}

static luminance(rgb){let c=[((((rgb>>16)&255))/255.0),((((rgb>>8)&255))/255.0),(((rgb&255))/255.0)];for(let i=0;(i<3);i++){c[i]=((c[i]<=0.03928)?(c[i]/12.92):Math.pow((((c[i]+0.055))/1.055),2.4));}return (((0.2126*c[0])+(0.7152*c[1]))+(0.0722*c[2]));}

static contrastRatio(a,b){let la=Design.luminance(a);let lb=Design.luminance(b);let hi=Math.max(la,lb);let lo=Math.min(la,lb);return (((hi+0.05))/((lo+0.05)));}

static touchTargetOk(sizeDp){return (sizeDp>=48);}

static gridColumns(widthDp){return ((widthDp>=600)?3:2);}

static modalButtonsOk(labels){if(((((labels===null)||(labels.length<1))||(labels.length>3)))){return false;}for(let l of labels){if((((l===null)||(l.trim().length===0)))){return false;}}return true;}

static isPrimaryModalButton(index){return (index===0);}

static modalCancelRuns(cancelable,hasCallback){return (cancelable&&hasCallback);}

constructor(){
{}
}
}
export class HubFilter {
static PUZZLE = 0;
static ARCADE = 1;
static BRETT = 2;
static WORT = 3;
static CAT_NAMES = ["Puzzle","Arcade","Brett","Wort"];
static norm(s){return s.toLowerCase().replaceAll("ä","a").replaceAll("ö","o").replaceAll("ü","u").replaceAll("ß","ss");}

static matches(name,desc,cat,query,catFilter){if((((catFilter>=0)&&(cat!==catFilter)))){return false;}if((((query===null)||(query.trim().length===0)))){return true;}let q=HubFilter.norm(query.trim());return ((HubFilter.norm(name).includes(q)||HubFilter.norm(desc).includes(q))||HubFilter.norm(HubFilter.CAT_NAMES[cat]).includes(q));}

constructor(){
{}
}
}
export class Stats {
static favorite(played){let best=-1;let bestV=0;for(let i=0;(i<played.length);i++){if(((played[i]>bestV))){bestV=played[i];best=i;}
}return best;}

static sum(v){let s=0;for(let x of v){s+=Math.max(0,x);}return s;}

constructor(){
{}
}
}
export class Progression {
static TROPHY_NAMES = ["Erster Schritt","Arcade-Kenner","Punktejäger","Schlangenbändiger","Vierer-König","Pixel-Detektiv","Streak-Star","Arcade-Legende"];
static TROPHY_XP = [10,100,300,600,1000,1600,2500,4000];
static xp$9(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed){return ((((((((((((((((((blocks/10)|0)+((g2048/20)|0))|0)+Math.imul(simon,15))|0)+((brick/10)|0))|0)+snake)|0)+Math.imul(connect4Wins,40))|0)+Math.imul(nonogramWins,50))|0)+Math.imul(streak,20))|0)+Math.imul(gamesPlayed,2))|0);}

static xp$12(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins){return ((((((Progression.xp$9(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed)+Math.imul(sudokuWins,60))|0)+Math.imul(puzzle15Wins,40))|0)+Math.imul(reversiWins,50))|0);}

static xp$15(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest){return ((((((Progression.xp$12(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins)+Math.imul(solitaireWins,80))|0)+Math.imul(checkersWins,50))|0)+((kniffelBest/5)|0))|0);}

static xp$18(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins){return ((((((Progression.xp$15(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest)+Math.imul(flappyBest,10))|0)+Math.imul(hockeyWins,50))|0)+Math.imul(mazeWins,40))|0);}

static xp$21(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins){return ((((((Progression.xp$18(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins)+Math.imul(wortleWins,50))|0)+Math.imul(chessWins,70))|0)+Math.imul(memoryWins,40))|0);}

static xp$23(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins){return ((((Progression.xp$21(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins)+((doodleBest/5)|0))|0)+Math.imul(numberWins,30))|0);}

static xp$25(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins,tdBestWave,battleshipWins){return ((((Progression.xp$23(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins)+Math.imul(tdBestWave,20))|0)+Math.imul(battleshipWins,60))|0);}

static xp$27(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins,tdBestWave,battleshipWins,pacBest,bubbleBest){return ((((Progression.xp$25(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins,tdBestWave,battleshipWins)+((pacBest/10)|0))|0)+((bubbleBest/10)|0))|0);}

static xp$29(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins,tdBestWave,battleshipWins,pacBest,bubbleBest,pinballBest,wortsucheWins){return ((((Progression.xp$27(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins,tdBestWave,battleshipWins,pacBest,bubbleBest)+((pinballBest/20)|0))|0)+Math.imul(wortsucheWins,50))|0);}

static xp$32(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins,tdBestWave,battleshipWins,pacBest,bubbleBest,pinballBest,wortsucheWins,match3Best,racerBest,weeklyBonus){return ((((((Progression.xp$29(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins,tdBestWave,battleshipWins,pacBest,bubbleBest,pinballBest,wortsucheWins)+((match3Best/10)|0))|0)+((racerBest/10)|0))|0)+Math.max(0,weeklyBonus))|0);}

static xp$34(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins,tdBestWave,battleshipWins,pacBest,bubbleBest,pinballBest,wortsucheWins,match3Best,racerBest,weeklyBonus,hangmanWins,rpsTournamentWins){return ((((Progression.xp$32(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins,tdBestWave,battleshipWins,pacBest,bubbleBest,pinballBest,wortsucheWins,match3Best,racerBest,weeklyBonus)+Math.imul(Math.max(0,hangmanWins),40))|0)+Math.imul(Math.max(0,rpsTournamentWins),50))|0);}

static xp$36(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins,tdBestWave,battleshipWins,pacBest,bubbleBest,pinballBest,wortsucheWins,match3Best,racerBest,weeklyBonus,hangmanWins,rpsTournamentWins,towerBest,colorBest){return ((((Progression.xp$34(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins,tdBestWave,battleshipWins,pacBest,bubbleBest,pinballBest,wortsucheWins,match3Best,racerBest,weeklyBonus,hangmanWins,rpsTournamentWins)+((Math.max(0,towerBest)/5)|0))|0)+((Math.max(0,colorBest)/10)|0))|0);}

static xp$38(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins,tdBestWave,battleshipWins,pacBest,bubbleBest,pinballBest,wortsucheWins,match3Best,racerBest,weeklyBonus,hangmanWins,rpsTournamentWins,towerBest,colorBest,crosswordWins,reactionBest){return ((((Progression.xp$36(blocks,g2048,simon,brick,snake,connect4Wins,nonogramWins,streak,gamesPlayed,sudokuWins,puzzle15Wins,reversiWins,solitaireWins,checkersWins,kniffelBest,flappyBest,hockeyWins,mazeWins,wortleWins,chessWins,memoryWins,doodleBest,numberWins,tdBestWave,battleshipWins,pacBest,bubbleBest,pinballBest,wortsucheWins,match3Best,racerBest,weeklyBonus,hangmanWins,rpsTournamentWins,towerBest,colorBest)+Math.imul(Math.max(0,crosswordWins),60))|0)+((Math.max(0,reactionBest)/10)|0))|0);}

static level(xp){let l=1;while(((xp>=Progression.xpForLevel(((l+1)|0))))){l++;}return l;}

static xpForLevel(level){return Math.imul(Math.imul((((level-1)|0)),(((level-1)|0))),100);}

static xpToNext(xp){return ((Progression.xpForLevel(((Progression.level(xp)+1)|0))-xp)|0);}

static trophies(xp){let t=J.arr([Progression.TROPHY_XP.length],false);for(let i=0;(i<t.length);i++){t[i]=(xp>=Progression.TROPHY_XP[i]);}return t;}

constructor(){
{}
}
}
export class Match3 {
static N = 8;
static COLORS = 6;
static START_MOVES = 25;
static TARGET = 1500;
fill(){for(let y=0;(y<Match3.N);y++){for(let x=0;(x<Match3.N);x++){let c;do{c=this.rnd.nextInt(Match3.COLORS);}
while(((((((x>=2)&&(this.b[y][((x-1)|0)]===c))&&(this.b[y][((x-2)|0)]===c)))||((((y>=2)&&(this.b[((y-1)|0)][x]===c))&&(this.b[((y-2)|0)][x]===c))))));this.b[y][x]=c;}
}if(((!this.hasMove()))){this.fill();}}

matches(){let m=J.arr([Match3.N,Match3.N],false);for(let y=0;(y<Match3.N);y++){let run=1;for(let x=1;(x<=Match3.N);x++){if(((((x<Match3.N)&&(this.b[y][x]===this.b[y][((x-1)|0)]))&&(this.b[y][x]>=0)))){run++;}else {if(((run>=3))){for(let k=((x-run)|0);(k<x);k++){m[y][k]=true;}}run=1;}
}
}
for(let x=0;(x<Match3.N);x++){let run=1;for(let y=1;(y<=Match3.N);y++){if(((((y<Match3.N)&&(this.b[y][x]===this.b[((y-1)|0)][x]))&&(this.b[y][x]>=0)))){run++;}else {if(((run>=3))){for(let k=((y-run)|0);(k<y);k++){m[k][x]=true;}}run=1;}
}
}
let out=[];for(let y=0;(y<Match3.N);y++){for(let x=0;(x<Match3.N);x++){if((m[y][x])){out.push([x,y]);}}}return out;}

swapCells(x1,y1,x2,y2){let t=this.b[y1][x1];this.b[y1][x1]=this.b[y2][x2];this.b[y2][x2]=t;}

hasMove(){return (this.hint()!==null);}

hint(){let dirs=[[1,0],[0,1]];for(let y=0;(y<Match3.N);y++){for(let x=0;(x<Match3.N);x++){for(let d of dirs){let nx=((x+d[0])|0);let ny=((y+d[1])|0);if((((nx>=Match3.N)||(ny>=Match3.N)))){continue;}this.swapCells(x,y,nx,ny);let ok=(!(this.matches().length===0));this.swapCells(x,y,nx,ny);if((ok)){return [x,y,nx,ny];}}
}}return null;}

trySwap(x1,y1,x2,y2){if((this.over)){return -1;}if((((((((((x1<0)||(y1<0))||(x2<0))||(y2<0))||(x1>=Match3.N))||(y1>=Match3.N))||(x2>=Match3.N))||(y2>=Match3.N)))){return -1;}if(((((Math.abs(((x1-x2)|0))+Math.abs(((y1-y2)|0)))|0)!==1))){return -1;}this.swapCells(x1,y1,x2,y2);if(((this.matches().length===0))){this.swapCells(x1,y1,x2,y2);return -1;}
this.movesLeft--;let gain=this.resolve();this.lastGain=gain;this.score+=gain;if(((this.score>=Match3.TARGET))){this.won=true;this.over=true;}
else {if(((this.movesLeft<=0))){this.over=true;}else {if(((!this.hasMove()))){this.shuffle();}}}return gain;}

resolve(){let total=0;let level=1;while((true)){let m=this.matches();if(((m.length===0))){break;}this.cascades++;total+=Math.imul(Math.imul(m.length,10),level);level++;for(let c of m){this.b[c[1]][c[0]]=-1;}for(let x=0;(x<Match3.N);x++){let write=((Match3.N-1)|0);for(let y=((Match3.N-1)|0);(y>=0);y--){if(((this.b[y][x]>=0))){let v=this.b[y][x];this.b[y][x]=-1;this.b[write--][x]=v;}
}while(((write>=0))){this.b[write--][x]=this.rnd.nextInt(Match3.COLORS);}}
}
return total;}

shuffle(){let vals=[];for(let row of this.b){for(let v of row){vals.push(v);}}for(let tries=0;(tries<200);tries++){J.shuffle(vals,this.rnd);let i=0;for(let y=0;(y<Match3.N);y++){for(let x=0;(x<Match3.N);x++){this.b[y][x]=vals[i++];}}if((((this.matches().length===0)&&this.hasMove()))){return;}}
this.fill();}

constructor(r){
this.b = J.arr([Match3.N,Match3.N],0);
this.score = 0;
this.movesLeft = Match3.START_MOVES;
this.cascades = 0;
this.lastGain = 0;
this.over = false;
this.won = false;
this.rnd = null;
{this.rnd=r;this.fill();}
}
}
export class Racer {
static LANES = 3;
static PLAYER_Y = 8.2;
static ROAD_H = 10.0;
move(dir){if((this.over)){return false;}let nl=Math.max(0,Math.min(((Racer.LANES-1)|0),((this.lane+dir)|0)));if(((nl===this.lane))){return false;}this.lane=nl;return true;}

spawn(r){let count=((r.nextInt(10)<3)?2:1);let lanes=[...[0,1,2]];J.shuffle(lanes,r);for(let i=0;(i<count);i++){this.obstacles.push([lanes[i],((-1.2)-(i*0.01))]);}}

step(dt,r){if((this.over)){return;}this.lastEvent=0;this.speed=Math.min(9.0,(this.speed+(dt*0.055)));this.distance+=(this.speed*dt);this.score=((((((((this.distance*10)))|0)+Math.imul(this.nearMisses,25))|0)+Math.imul(this.overtakes,10))|0);if(((this.invincible>0))){this.invincible-=dt;}this.spawnIn-=dt;if(((this.spawnIn<=0))){this.spawn(r);this.spawnIn=(Math.max(0.55,(1.35-(this.speed*0.07)))*((0.8+(r.nextDouble()*0.5))));}
let it=J.iterator(this.obstacles);while((it.hasNext())){let o=it.next();let prevY=o[1];o[1]+=(this.speed*dt);let inZone=((o[1]>(Racer.PLAYER_Y-0.75))&&(o[1]<(Racer.PLAYER_Y+0.75)));if((((inZone&&(((o[0])|0)===this.lane))&&(this.invincible<=0)))){this.lives--;this.lastEvent=1;this.invincible=1.6;it.remove();if(((this.lives<=0))){this.over=true;}continue;}
if((((prevY<(Racer.PLAYER_Y+0.75))&&(o[1]>=(Racer.PLAYER_Y+0.75))))){this.overtakes++;if(((Math.abs(((((o[0])|0)-this.lane)|0))===1))){this.nearMisses++;this.lastEvent=2;}
}
if(((o[1]>(Racer.ROAD_H+1.2)))){it.remove();}}
this.score=((((((((this.distance*10)))|0)+Math.imul(this.nearMisses,25))|0)+Math.imul(this.overtakes,10))|0);}

constructor(){
this.lane = 1;
this.score = 0;
this.lives = 3;
this.nearMisses = 0;
this.overtakes = 0;
this.lastEvent = 0;
this.speed = 3.2;
this.distance = 0;
this.spawnIn = 0.8;
this.invincible = 0;
this.over = false;
this.obstacles = [];
{}
}
}
export class Weekly {
static GOAL_GAMES = 10;
static BONUS_XP = 100;
static weekKey(weekYear,week){return ((Math.imul(weekYear,100)+week)|0);}

static gameIndex(weekYear,week,gameCount){let seed=((weekYear*100)+week);seed=((((seed*1103515245)+12345))&2147483647);return ((((seed%Math.max(1,gameCount))))|0);}

static goalReached(gamesThisWeek){return (gamesThisWeek>=Weekly.GOAL_GAMES);}

static progressPct(gamesThisWeek){return Math.min(100,((Math.imul(Math.max(0,gamesThisWeek),100)/Weekly.GOAL_GAMES)|0));}

constructor(){
{}
}
}
export class Profile {
static AVATARS = ["🦊","🐺","🦁","🐸","🤖","👾","🏎️","💎","🚀","🐼"];
static MAX_NAME = 16;
static sanitize(name){if(((name===null))){return "Spieler";}let s=name.trim().replace(new RegExp("\\s+",'g')," ");if(((s.length===0))){return "Spieler";}if(((s.length>Profile.MAX_NAME))){s=s.substring(0,Profile.MAX_NAME).trim();}return ((s.length===0)?"Spieler":s);}

static clampAvatar(i){return Math.max(0,Math.min(((Profile.AVATARS.length-1)|0),i));}

constructor(){
{}
}
}
export class Hangman {
static CATEGORIES = ["Tiere","Essen","Natur","Sport","Stadt & Land","Berufe"];
static WORDS = [["ELEFANT","GIRAFFE","PINGUIN","KÄNGURU","NILPFERD","SCHMETTERLING","EICHHÖRNCHEN","FLEDERMAUS","KROKODIL","DELFIN","WALROSS","EISBÄR","FUCHS","WOLF","HIRSCH","HASE","KANINCHEN","HAMSTER","PAPAGEI","EULE","ADLER","FALKE","STORCH","SCHWAN","ENTE","HUHN","ZIEGE","SCHAF","PFERD","KAMEL","LÖWE","TIGER","LEOPARD","GEPARD","GORILLA","ZEBRA","FLUSSPFERD"],["APFEL","BIRNE","BANANE","ERDBEERE","KIRSCHE","PFIRSICH","ANANAS","MELONE","ZITRONE","ORANGE","TRAUBE","KARTOFFEL","TOMATE","GURKE","PAPRIKA","ZWIEBEL","KNOBLAUCH","KAROTTE","BROKKOLI","BLUMENKOHL","SPINAT","SALAT","BROT","BRÖTCHEN","KÄSE","BUTTER","MILCH","JOGHURT","QUARK","NUDELN","REIS","PIZZA","SUPPE","KUCHEN","SCHOKOLADE","HONIG","MARMELADE","WURST","SCHINKEN","HÄHNCHEN","PFANNKUCHEN"],["BAUM","WALD","WIESE","BLUME","ROSE","TULPE","SONNENBLUME","REGEN","SCHNEE","GEWITTER","BLITZ","DONNER","WOLKE","SONNE","MOND","STERN","HIMMEL","MEER","FLUSS","BACH","BERG","INSEL","STRAND","WÜSTE","DSCHUNGEL","MOOS","FELS","STEIN","SAND","ERDE","FEUER","WIND","STURM","NEBEL","REGENBOGEN","FRÜHLING","SOMMER","HERBST","WINTER"],["FUSSBALL","HANDBALL","BASKETBALL","VOLLEYBALL","TENNIS","TISCHTENNIS","BADMINTON","GOLF","BOXEN","JUDO","KARATE","SCHWIMMEN","LAUFEN","RADFAHREN","SKIFAHREN","SNOWBOARD","SURFEN","SEGELN","RUDERN","KLETTERN","WANDERN","TURNEN","TANZEN","YOGA","FITNESS","MARATHON","TRIATHLON","FECHTEN","RINGEN","GEWICHTHEBEN","SPEERWERFEN","WEITSPRUNG","HOCHSPRUNG","STAFFELLAUF","BOGENSCHIESSEN","REITEN"],["BERLIN","HAMBURG","MÜNCHEN","KÖLN","FRANKFURT","STUTTGART","DÜSSELDORF","LEIPZIG","DRESDEN","HANNOVER","BREMEN","ESSEN","DORTMUND","DEUTSCHLAND","ÖSTERREICH","SCHWEIZ","FRANKREICH","ITALIEN","SPANIEN","PORTUGAL","GRIECHENLAND","TÜRKEI","POLEN","TSCHECHIEN","UNGARN","KROATIEN","DÄNEMARK","SCHWEDEN","NORWEGEN","FINNLAND","ISLAND","IRLAND","ENGLAND","NIEDERLANDE","BELGIEN","LUXEMBURG"],["ARZT","ÄRZTIN","LEHRER","LEHRERIN","BAUER","BÄCKER","METZGER","KOCH","KÖCHIN","KELLNER","FRISEUR","MECHANIKER","ELEKTRIKER","KLEMPNER","MALER","TISCHLER","MAURER","ARCHITEKT","INGENIEUR","PROGRAMMIERER","DESIGNER","FOTOGRAF","JOURNALIST","SCHAUSPIELER","SÄNGER","MUSIKER","TRAINER","POLIZIST","FEUERWEHRMANN","KRANKENPFLEGER","APOTHEKER","TIERARZT","ANWALT","RICHTER","NOTAR","VERKÄUFER","KASSIERER","POSTBOTE","BUSFAHRER","PILOT","KAPITÄN"]];
static ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ";
static MAX_ERRORS = 10;
static random(cat,r){let c=((((cat<0)||(cat>=Hangman.CATEGORIES.length)))?r.nextInt(Hangman.CATEGORIES.length):cat);return new Hangman(Hangman.WORDS[c][r.nextInt(Hangman.WORDS[c].length)],c);}

static totalWords(){let n=0;for(let w of Hangman.WORDS){n+=w.length;}return n;}

guess(ch){if((this.over)){return 0;}let up=J.Character_toUpperCase(ch);let idx=Hangman.ALPHABET.indexOf(String.fromCharCode(up));if((((idx<0)||this.guessed[idx]))){return 0;}this.guessed[idx]=true;if(((this.word.indexOf(String.fromCharCode(up))>=0))){if((this.isComplete())){this.won=true;this.over=true;}
return 1;}
this.errors++;if(((this.errors>=Hangman.MAX_ERRORS))){this.over=true;}return -1;}

isComplete(){for(let i=0;(i<this.word.length);i++){let idx=Hangman.ALPHABET.indexOf(String.fromCharCode(this.word.charCodeAt(i)));if((((idx<0)||(!this.guessed[idx])))){return false;}}
return (this.word.length>0);}

letterState(ch){let idx=Hangman.ALPHABET.indexOf(String.fromCharCode(J.Character_toUpperCase(ch)));if((((idx<0)||(!this.guessed[idx])))){return 0;}return ((this.word.indexOf(String.fromCharCode(Hangman.ALPHABET.charCodeAt(idx)))>=0)?1:2);}

isGuessed(ch){let idx=Hangman.ALPHABET.indexOf(String.fromCharCode(J.Character_toUpperCase(ch)));return ((idx>=0)&&this.guessed[idx]);}

masked(){let sb=new J.StringBuilder();for(let i=0;(i<this.word.length);i++){if(((i>0))){sb.append(String.fromCharCode(32));}let ch=this.word.charCodeAt(i);sb.append(String.fromCharCode(((this.isGuessed(ch)||((this.over&&(!this.won))))?ch:95)));}
return sb.toString();}

remainingErrors(){return Math.max(0,((Hangman.MAX_ERRORS-this.errors)|0));}

revealedCount(){let n=0;for(let i=0;(i<this.word.length);i++){if((this.isGuessed(this.word.charCodeAt(i)))){n++;}}return n;}

constructor(word,category){
this.word = null;
this.category = 0;
this.guessed = J.arr([Hangman.ALPHABET.length],false);
this.errors = 0;
this.over = false;
this.won = false;
{this.word=((word===null)?"":word.toUpperCase());this.category=Math.max(0,Math.min(((Hangman.CATEGORIES.length-1)|0),category));}
}
}
export class Rps {
static STEIN = 0;
static PAPIER = 1;
static SCHERE = 2;
static NAMES = ["Stein","Papier","Schere"];
static EMOJI = ["✊","✋","✌️"];
static DIFF_NAMES = ["Leicht","Mittel","Schwer"];
static counter(move){return ((((move+1)|0))%3);}

static outcome(player,ai){if(((player===ai))){return 0;}return ((Rps.counter(ai)===player)?1:-1);}

static targetForBestOf(bestOf){return ((((bestOf/2)|0)+1)|0);}

constructor(){
{}
}
}
export class Rps$Ai {
randomChance(){return ((this.difficulty===0)?0.65:((this.difficulty===1)?0.35:0.15));}

record(playerMove){if((((playerMove>=0)&&(playerMove<3)))){this.history.push(playerMove);}while(((this.history.length>200))){this.history.splice(0,1)[0];}}

predict(){if(((this.history.length===0))){return -1;}let score=J.arr([3],0);for(let i=0;(i<this.history.length);i++){let recency=(1.0+((2.0*i)/Math.max(1,this.history.length)));score[this.history[i]]+=recency;}
let last=this.history[((this.history.length-1)|0)];let transW=((this.difficulty===0)?1.0:((this.difficulty===1)?3.0:5.0));for(let i=0;(((i+1)|0)<this.history.length);i++){if(((this.history[i]===last))){score[this.history[((i+1)|0)]]+=transW;}}score[last]+=((this.difficulty===0)?0.5:1.5);let best=0;for(let m=1;(m<3);m++){if(((score[m]>score[best]))){best=m;}}return best;}

choose(r){if((((this.history.length===0)||(r.nextDouble()<this.randomChance())))){return r.nextInt(3);}let p=this.predict();return ((p<0)?r.nextInt(3):Rps.counter(p));}

constructor(difficulty){
this.difficulty = 0;
this.history = [];
{this.difficulty=Math.max(0,Math.min(2,difficulty));}
}
}
export class Rps$Tournament {
play(player,ai){if((this.over)){return 0;}let o=Rps.outcome(player,ai);this.rounds++;if(((o>0))){this.playerWins++;}else {if(((o<0))){this.aiWins++;}else {this.draws++;}}if(((this.playerWins>=this.targetWins))){this.over=true;this.won=true;}
else {if(((this.aiWins>=this.targetWins))){this.over=true;}}return o;}

constructor(targetWins){
this.targetWins = 0;
this.playerWins = 0;
this.aiWins = 0;
this.draws = 0;
this.rounds = 0;
this.over = false;
this.won = false;
{this.targetWins=Math.max(1,targetWins);}
}
}
export class Backup {
static FORMAT = "pocketarcade-backup";
static VERSION = 1;
static escape(s){let sb=new J.StringBuilder();for(let i=0;(i<s.length);i++){let c=s.charCodeAt(i);switch((c)){case 34:sb.append("\\\"");break;case 92:sb.append("\\\\");break;case 10:sb.append("\\n");break;case 13:sb.append("\\r");break;case 9:sb.append("\\t");break;case 8:sb.append("\\b");break;case 12:sb.append("\\f");break;default:if(((c<32))){sb.append(J.format("\\u%04x",((c)|0)));}else {sb.append(String.fromCharCode(c));}}
}
return sb.toString();}

static validKey(k){if(((((k===null)||(k.length===0))||(k.length>64)))){return false;}for(let i=0;(i<k.length);i++){let c=k.charCodeAt(i);if(((!((((((c>=97)&&(c<=122))||((c>=65)&&(c<=90)))||((c>=48)&&(c<=57)))||(c===95)))))){return false;}}
return true;}

static serialize(data){if((((data===null)||(data.size===0)))){throw new J.IllegalArgumentException("Keine Daten zum Sichern.");}let keys=[...data.keys()];J.sort(keys);let sb=new J.StringBuilder();sb.append("{\"format\":\"").append(Backup.FORMAT).append("\",\"version\":").append(Backup.VERSION).append(",\"data\":{");let first=true;for(let k of keys){if(((!Backup.validKey(k)))){throw new J.IllegalArgumentException(("Ungültiger Schlüssel: "+k));}let v=(data.get(k)??null);if(((!first))){sb.append(String.fromCharCode(44));}first=false;sb.append(String.fromCharCode(34)).append(Backup.escape(k)).append("\":");if((J.is(v,"java.lang.Boolean"))){sb.append(v);}else {if((J.is(v,"java.lang.Integer"))){sb.append(v);}else {if((J.is(v,"java.lang.Long"))){let l=(v);if((((l<(-2147483648))||(l>2147483647)))){throw new J.IllegalArgumentException(("Zahl zu groß: "+k));}sb.append(l);}
else {if((J.is(v,"java.lang.String"))){sb.append(String.fromCharCode(34)).append(Backup.escape((v))).append(String.fromCharCode(34));}else {throw new J.IllegalArgumentException(("Nicht unterstützter Wert: "+k));}}}}}
sb.append("}}");return sb.toString();}

static parse(text){if((((text===null)||(text.trim().length===0)))){throw new J.IllegalArgumentException("Kein Backup-Text eingefügt.");}if(((text.length>200000))){throw new J.IllegalArgumentException("Backup-Text ist zu lang.");}let p=new Backup$Parser(text);let root=p.value();p.ws();if(((p.i!==text.length))){throw new J.IllegalArgumentException("Unerwartete Zeichen nach dem Backup.");}if(((!(J.is(root,"java.util.Map"))))){throw new J.IllegalArgumentException("Backup muss ein JSON-Objekt sein.");}let top=(root);for(let k of top.keys()){if(((((!J.eq("format",k))&&(!J.eq("version",k)))&&(!J.eq("data",k))))){throw new J.IllegalArgumentException(("Unbekanntes Feld im Backup: "+k));}}if(((!J.eq(Backup.FORMAT,(top.get("format")??null))))){throw new J.IllegalArgumentException("Kein PocketArcade-Backup (Format fehlt/falsch).");}let ver=(top.get("version")??null);if((((!(J.is(ver,"java.lang.Long")))||((ver)!==Backup.VERSION)))){throw new J.IllegalArgumentException("Nicht unterstützte Backup-Version.");}let dataObj=(top.get("data")??null);if(((!(J.is(dataObj,"java.util.Map"))))){throw new J.IllegalArgumentException("Backup enthält keine Daten.");}let data=(dataObj);if(((data.size===0))){throw new J.IllegalArgumentException("Backup enthält keine Daten.");}if(((data.size>500))){throw new J.IllegalArgumentException("Backup enthält zu viele Einträge.");}let out=new Map();for(let e of J.entries(data)){let k=(e.getKey());if(((!Backup.validKey(k)))){throw new J.IllegalArgumentException(("Ungültiger Schlüssel: "+k));}let v=e.getValue();if(((J.is(v,"java.lang.Boolean")||J.is(v,"java.lang.String")))){if(((J.is(v,"java.lang.String")&&(((v)).length>10000)))){throw new J.IllegalArgumentException(("Text zu lang: "+k));}out.set(k,v);}
else {if((J.is(v,"java.lang.Long"))){let l=(v);if((((l<(-2147483648))||(l>2147483647)))){throw new J.IllegalArgumentException(("Zahl zu groß: "+k));}out.set(k,((l)|0));}
else {throw new J.IllegalArgumentException((("Nicht unterstützter Wert bei "+k)+" (nur Zahl/Text/Wahrheitswert)."));}}}
return out;}

constructor(){
{}
}
}
export class Backup$Parser {
ws(){while((((this.i<this.s.length)&&(" \u0009\n\u000d".indexOf(String.fromCharCode(this.s.charCodeAt(this.i)))>=0)))){this.i++;}}

err(m){return new J.IllegalArgumentException((((m+" (Position ")+this.i)+")"));}

value(){this.ws();if(((this.i>=this.s.length))){throw this.err("Unerwartetes Ende");}let c=this.s.charCodeAt(this.i);if(((c===123))){return this.object();}if(((c===91))){return this.array();}if(((c===34))){return this.string();}if(((c===116))){this.expect("true");return true;}
if(((c===102))){this.expect("false");return false;}
if(((c===110))){this.expect("null");return null;}
return this.number();}

expect(lit){if(((!this.s.startsWith(lit,this.i)))){throw this.err("Ungültiger Wert");}this.i+=lit.length;}

object(){let m=new Map();this.i++;this.ws();if((((this.i<this.s.length)&&(this.s.charCodeAt(this.i)===125)))){this.i++;return m;}
while((true)){this.ws();if((((this.i>=this.s.length)||(this.s.charCodeAt(this.i)!==34)))){throw this.err("Schlüssel erwartet");}let k=this.string();this.ws();if((((this.i>=this.s.length)||(this.s.charCodeAt(this.i)!==58)))){throw this.err("':' erwartet");}this.i++;let v=this.value();if((m.has(k))){throw this.err(("Doppelter Schlüssel: "+k));}m.set(k,v);this.ws();if(((this.i>=this.s.length))){throw this.err("Unerwartetes Ende");}let c=this.s.charCodeAt(this.i);if(((c===44))){this.i++;continue;}
if(((c===125))){this.i++;return m;}
throw this.err("',' oder '}' erwartet");}
}

array(){let l=[];this.i++;this.ws();if((((this.i<this.s.length)&&(this.s.charCodeAt(this.i)===93)))){this.i++;return l;}
while((true)){l.push(this.value());this.ws();if(((this.i>=this.s.length))){throw this.err("Unerwartetes Ende");}let c=this.s.charCodeAt(this.i);if(((c===44))){this.i++;continue;}
if(((c===93))){this.i++;return l;}
throw this.err("',' oder ']' erwartet");}
}

string(){let sb=new J.StringBuilder();this.i++;while((true)){if(((this.i>=this.s.length))){throw this.err("Text nicht abgeschlossen");}let c=this.s.charCodeAt(this.i++);if(((c===34))){return sb.toString();}if(((c<32))){throw this.err("Steuerzeichen im Text");}if(((c===92))){if(((this.i>=this.s.length))){throw this.err("Escape nicht abgeschlossen");}let e=this.s.charCodeAt(this.i++);switch((e)){case 34:sb.append(String.fromCharCode(34));break;case 92:sb.append(String.fromCharCode(92));break;case 47:sb.append(String.fromCharCode(47));break;case 98:sb.append(String.fromCharCode(8));break;case 102:sb.append(String.fromCharCode(12));break;case 110:sb.append(String.fromCharCode(10));break;case 114:sb.append(String.fromCharCode(13));break;case 116:sb.append(String.fromCharCode(9));break;case 117:{let cp=this.hex4();if((((cp>=55296)&&(cp<=56319)))){if(((((((this.i+1)|0)<this.s.length)&&(this.s.charCodeAt(this.i)===92))&&(this.s.charCodeAt(((this.i+1)|0))===117)))){this.i+=2;let lo=this.hex4();if((((lo<56320)||(lo>57343)))){throw this.err("Ungültiges Surrogatpaar");}sb.appendCodePoint(J.Character_toCodePoint(((cp)&65535),((lo)&65535)));}
else {throw this.err("Ungültiges Surrogatpaar");}}
else {if((((cp>=56320)&&(cp<=57343)))){throw this.err("Ungültiges Surrogat");}else {sb.append(String.fromCharCode(((cp)&65535)));}}break;}
default:throw this.err("Ungültiges Escape");}
}
else {sb.append(String.fromCharCode(c));}}
}

hex4(){if(((((this.i+4)|0)>this.s.length))){throw this.err("Ungültiges \\u-Escape");}let v=0;for(let k=0;(k<4);k++){let d=J.Character_digit(this.s.charCodeAt(this.i++),16);if(((d<0))){throw this.err("Ungültiges \\u-Escape");}v=((Math.imul(v,16)+d)|0);}
return v;}

number(){let start=this.i;if((((this.i<this.s.length)&&(this.s.charCodeAt(this.i)===45)))){this.i++;}if((((this.i>=this.s.length)||(!J.Character_isDigit(this.s.charCodeAt(this.i)))))){throw this.err("Ungültiger Wert");}if(((this.s.charCodeAt(this.i)===48))){this.i++;}else {while((((this.i<this.s.length)&&J.Character_isDigit(this.s.charCodeAt(this.i))))){this.i++;}}let dbl=false;if((((this.i<this.s.length)&&(this.s.charCodeAt(this.i)===46)))){dbl=true;this.i++;if((((this.i>=this.s.length)||(!J.Character_isDigit(this.s.charCodeAt(this.i)))))){throw this.err("Ungültige Zahl");}while((((this.i<this.s.length)&&J.Character_isDigit(this.s.charCodeAt(this.i))))){this.i++;}}
if((((this.i<this.s.length)&&(((this.s.charCodeAt(this.i)===101)||(this.s.charCodeAt(this.i)===69)))))){dbl=true;this.i++;if((((this.i<this.s.length)&&(((this.s.charCodeAt(this.i)===43)||(this.s.charCodeAt(this.i)===45)))))){this.i++;}if((((this.i>=this.s.length)||(!J.Character_isDigit(this.s.charCodeAt(this.i)))))){throw this.err("Ungültige Zahl");}while((((this.i<this.s.length)&&J.Character_isDigit(this.s.charCodeAt(this.i))))){this.i++;}}
let num=this.s.substring(start,this.i);try{return (dbl?(J.Double_valueOf(num)):(J.Long_valueOf(num)));}
catch(ex){if(!(ex instanceof J.NumberFormatException))throw ex;throw this.err("Zahl zu groß");}}

constructor(s){
this.s = null;
this.i = 0;
{this.s=s;}
}
}
export class TowerStack {
static FIELD = 100;
static START_W = 60;
static PERFECT_TOL = 2.0;
tick(dtSec){if(((this.over||(dtSec<=0)))){return;}this.x+=((this.dir*this.speed)*Math.min(dtSec,0.05));let max=(TowerStack.FIELD-this.width);if(((this.x<0))){this.x=(-this.x);this.dir=1;}
if(((this.x>max))){this.x=((2*max)-this.x);this.dir=-1;}
this.x=Math.max(0,Math.min(max,this.x));}

place(){if((this.over)){return -1;}let left=Math.max(this.x,this.prevX);let right=Math.min((this.x+this.width),(this.prevX+this.prevW));let overlap=(right-left);if(((overlap<=0))){this.over=true;return -1;}
let perfect=(Math.abs((this.x-this.prevX))<=TowerStack.PERFECT_TOL);this.lastTrim=((Math.round((this.width-overlap)))|0);if((perfect)){left=this.prevX;overlap=Math.min(TowerStack.START_W,(this.prevW+2));this.perfects++;this.score+=25;}
else {this.score+=10;}this.height++;this.blocks.push([left,overlap]);this.prevX=left;this.prevW=overlap;this.width=overlap;this.speed=Math.min(95,(38+(this.height*2.2)));this.dir=((((this.height%2)===0))?1:-1);this.x=((this.dir>0)?0:(TowerStack.FIELD-this.width));return (perfect?1:0);}

constructor(){
this.blocks = [];
this.x = 0;
this.width = TowerStack.START_W;
this.prevX = 20;
this.prevW = TowerStack.START_W;
this.speed = 38;
this.dir = 1;
this.height = 0;
this.score = 0;
this.perfects = 0;
this.lastTrim = 0;
this.over = false;
{this.blocks.push([this.prevX,this.prevW]);}
}
}
export class ColorCatch {
static NAMES = ["Rot","Blau","Grün","Gelb","Lila","Orange"];
timeLimitMs(){return Math.max(1400,((3200-Math.imul(this.round,90))|0));}

next(r){if((this.over)){return;}this.ink=r.nextInt(ColorCatch.NAMES.length);this.word=(((r.nextInt(4)===0))?this.ink:((((((this.ink+1)|0)+r.nextInt(((ColorCatch.NAMES.length-1)|0)))|0))%ColorCatch.NAMES.length));let pool=[];for(let i=0;(i<ColorCatch.NAMES.length);i++){if(((i!==this.ink))){pool.push(i);}}J.shuffle(pool,r);this.options[0]=this.ink;for(let i=1;(i<4);i++){this.options[i]=pool[((i-1)|0)];}for(let i=3;(i>0);i--){let j=r.nextInt(((i+1)|0));let t=this.options[i];this.options[i]=this.options[j];this.options[j]=t;}
this.round++;}

answer(choice,r){if((this.over)){return false;}let ok=(choice===this.ink);if((ok)){this.streak++;this.bestStreak=Math.max(this.bestStreak,this.streak);this.correctCount++;this.score+=((100+Math.imul(this.streak,10))|0);}
else {this.streak=0;this.lives--;if(((this.lives<=0))){this.over=true;return false;}
}
this.next(r);return ok;}

timeout(r){if((this.over)){return false;}this.streak=0;this.lives--;if(((this.lives<=0))){this.over=true;return false;}
this.next(r);return true;}

constructor(r){
this.word = 0;
this.ink = 1;
this.score = 0;
this.streak = 0;
this.bestStreak = 0;
this.lives = 3;
this.round = 0;
this.correctCount = 0;
this.options = J.arr([4],0);
this.over = false;
{this.next(r);}
}
}
export class CrosswordMini {
static GRIDS = ["KATZE#/UHR###/CAUTO#/HU####/ESONNE/N#####","WOLKE#/AST###/SALTE#/SN####/EDANKE/R#####","GURKE#/ARM###/ROPAL#/TS####/EESSEN/N#####"];
static WORDS = ["KATZE|0|0|0|Haustier, das schnurrt;UHR|0|1|0|Zeigt die Zeit an;AUTO|1|2|0|Faehrt auf vier Raedern;SONNE|1|4|0|Scheint am Himmel;KUCHEN|0|0|1|Suesse Leckerei zum Kaffee;HAUS|1|1|1|Darin wohnt man","WOLKE|0|0|0|Weiss am Himmel;AST|0|1|0|Teil eines Baums;ALTE|1|2|0|Nicht mehr jung, Mehrzahl;DANKE|1|4|0|Hoefliches Wort;WASSER|0|0|1|Trinken wir jeden Tag;SAND|1|1|1|Am Strand zu finden","GURKE|0|0|0|Gruenes Gemuese;ARM|0|1|0|Koerperteil mit Hand;OPAL|1|2|0|Schillernder Edelstein;ESSEN|1|4|0|Mahlzeit;GARTEN|0|0|1|Blumen und Gemuese wachsen hier;ROSE|1|1|1|Blume mit Dornen"];
static puzzleCount(){return CrosswordMini.GRIDS.length;}

isBlock(x,y){return (((((x<0)||(y<0))||(x>=this.width))||(y>=this.height))||(this.rows[y].charCodeAt(x)===35));}

solution(x,y){return (this.isBlock(x,y)?35:this.rows[y].charCodeAt(x));}

setLetter(x,y,ch){if(((this.over||this.isBlock(x,y)))){return false;}let up=J.Character_toUpperCase(ch);if((((up<65)||(up>90)))){return false;}if(((this.user[y][x]===up))){return true;}this.user[y][x]=up;if(((up!==this.solution(x,y)))){this.errors++;}if((this.isSolved())){this.won=true;this.over=true;}
return true;}

clear(x,y){if((((!this.over)&&(!this.isBlock(x,y))))){this.user[y][x]=0;}}

filledCells(){let n=0;for(let y=0;(y<this.height);y++){for(let x=0;(x<this.width);x++){if((((!this.isBlock(x,y))&&(this.user[y][x]!==0)))){n++;}}}return n;}

totalCells(){let n=0;for(let y=0;(y<this.height);y++){for(let x=0;(x<this.width);x++){if(((!this.isBlock(x,y)))){n++;}}}return n;}

correctCells(){let n=0;for(let y=0;(y<this.height);y++){for(let x=0;(x<this.width);x++){if((((!this.isBlock(x,y))&&(this.user[y][x]===this.solution(x,y))))){n++;}}}return n;}

isSolved(){return (this.correctCells()===this.totalCells());}

revealHint(){if((this.over)){return false;}for(let y=0;(y<this.height);y++){for(let x=0;(x<this.width);x++){if((((!this.isBlock(x,y))&&(this.user[y][x]!==this.solution(x,y))))){this.user[y][x]=this.solution(x,y);this.hintsUsed++;if((this.isSolved())){this.won=true;this.over=true;}
return true;}
}}return false;}

wordAt(x,y,dir){let fallback=-1;for(let i=0;(i<this.words.length);i++){let w=this.words[i];let wx=J.Integer_parseInt(w[1]);let wy=J.Integer_parseInt(w[2]);let wd=J.Integer_parseInt(w[3]);let hit=((wd===0)?((((y===wy)&&(x>=wx))&&(x<((wx+w[0].length)|0)))):((((x===wx)&&(y>=wy))&&(y<((wy+w[0].length)|0)))));if((hit)){if(((wd===dir))){return i;}fallback=i;}
}
return fallback;}

placementsValid(){for(let w of this.words){let wx=J.Integer_parseInt(w[1]);let wy=J.Integer_parseInt(w[2]);let wd=J.Integer_parseInt(w[3]);for(let i=0;(i<w[0].length);i++){let x=((wd===0)?((wx+i)|0):wx);let y=((wd===0)?wy:((wy+i)|0));if(((this.isBlock(x,y)||(this.solution(x,y)!==w[0].charCodeAt(i))))){return false;}}
}
return true;}

constructor(puzzle){
this.puzzle = 0;
this.width = 0;
this.height = 0;
this.rows = null;
this.words = [];
this.user = null;
this.errors = 0;
this.hintsUsed = 0;
this.over = false;
this.won = false;
{this.puzzle=Math.max(0,Math.min(((CrosswordMini.GRIDS.length-1)|0),puzzle));this.rows=J.split(CrosswordMini.GRIDS[this.puzzle],"/");this.height=this.rows.length;this.width=this.rows[0].length;this.user=J.arr([this.height,this.width],0);for(let w of J.split(CrosswordMini.WORDS[this.puzzle],";")){this.words.push(J.split(w,"\\|"));}}
}
}
export class Reaction {
static ROUNDS = 5;
static IDLE = 0;
static WAITING = 1;
static READY = 2;
static DONE = 3;
startRound(nowMs,delayMs){if(((this.state===Reaction.DONE))){return;}this.state=Reaction.WAITING;this.readyAt=(nowMs+Math.max(300,delayMs));}

tick(nowMs){if((((this.state===Reaction.WAITING)&&(nowMs>=this.readyAt)))){this.state=Reaction.READY;return true;}
return (this.state===Reaction.READY);}

tap(nowMs){if(((this.state===Reaction.WAITING))){this.falseStarts++;this.state=Reaction.IDLE;return -2;}
if(((this.state!==Reaction.READY))){return -1;}let ms=((Math.max(0,(nowMs-this.readyAt)))|0);this.lastMs=ms;this.times.push(ms);this.round++;this.score+=Reaction.pointsFor(ms);this.state=((this.round>=Reaction.ROUNDS)?Reaction.DONE:Reaction.IDLE);return ms;}

static pointsFor(ms){if(((ms<0))){return 0;}return Math.max(0,((600-ms)|0));}

averageMs(){if(((this.times.length===0))){return 0;}let s=0;for(let t of this.times){s+=t;}return ((s/this.times.length)|0);}

bestMs(){if(((this.times.length===0))){return 0;}let b=2147483647;for(let t of this.times){b=Math.min(b,t);}return b;}

over(){return (this.state===Reaction.DONE);}

static rating(avgMs){if(((avgMs<=0))){return "-";}if(((avgMs<200))){return "Blitzschnell";}if(((avgMs<260))){return "Sehr schnell";}if(((avgMs<330))){return "Gut";}if(((avgMs<430))){return "Solide";}return "Entspannt";}

constructor(){
this.state = Reaction.IDLE;
this.round = 0;
this.falseStarts = 0;
this.score = 0;
this.lastMs = -1;
this.times = [];
this.readyAt = 0;
{}
}
}
