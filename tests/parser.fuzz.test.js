// Ground-truth check of the rule-based interpreter: for random true solutions, write true clues of every
// type (Spanish and English), parse them, and require each constraint to hold and to name the right people.
const CP = require('../parser.js'), Core = require('../core.js');
const base = require('./sample.json');
function run(P, iters) {
const W=Core.prepare({...P,clues:[]});
let seed=7;const rnd=()=>(seed=(seed*1103515245+12345)%2147483648)/2147483648;const pick=a=>a[Math.floor(rnd()*a.length)];
const N=W.N,n=W.n,name=p=>P.people[p].name, room=r=>P.rooms[r].name, obj=o=>P.objectTypes[o].name;
const lcR=r=>room(r).toLowerCase(), lcO=o=>obj(o).toLowerCase();
const art={Silla:'una',Alfombra:'una',Cama:'una',Mesa:'una',Planta:'una','Estantería':'una',Caja:'una'};
const ord=['primera','segunda','tercera','cuarta','quinta','sexta','séptima','octava','novena'],ordEn=['first','second','third','fourth','fifth','sixth','seventh','eighth','ninth'];
const numEs=['','una','dos','tres','cuatro','cinco','seis','siete','ocho'],numEn=['','one','two','three','four','five','six','seven','eight'];
function truth(){for(;;){const perm=[...Array(n).keys()].sort(()=>rnd()-.5);const pos=perm.map((j,i)=>W.at(i,j));if(pos.every(W.occ)){const who=[...Array(N).keys()].sort(()=>rnd()-.5);return who.map(k=>pos[k]);}}}
const bad=[];let total=0,unparsed=0;
for(let it=0;it<iters;it++){
  const T=truth();
  for(let p=0;p<N;p++){
    const c=T[p], q=pick([...Array(N).keys()].filter(x=>x!==p)), d=T[q];
    const S=[];
    S.push([`${name(p)} estaba en ${pick(['la','el'])} ${lcR(c.r)}.`,{t:'room',P:p}]);
    S.push([`${name(p)} was in the ${lcR(c.r)}.`,{t:'room',P:p}]);
    S.push([`${name(p)} estaba en la fila ${c.i+1}.`,{t:'row',P:p}]);
    S.push([`${name(p)} estaba en la ${ord[c.j]} columna.`,{t:'col',P:p}]);
    S.push([`${name(p)} was in the ${ordEn[c.i]} row.`,{t:'row',P:p}]);
    if(c.o!=null&&W.occ(c)){S.push([`${name(p)} estaba sobre ${art[obj(c.o)]||'una'} ${lcO(c.o)}.`,{t:'on',P:p}]);S.push([`${name(p)} was on a ${['Silla','Alfombra','Cama'].includes(obj(c.o))?{Silla:'chair',Alfombra:'rug',Cama:'bed'}[obj(c.o)]:lcO(c.o)}.`,{t:'on',P:p}]);}
    const nbo=W.nb(c).filter(e=>e.o!=null).map(e=>e.o);
    if(nbo.length){const o=pick(nbo);S.push([`${name(p)} estaba junto a ${art[obj(o)]||'una'} ${lcO(o)}.`,{t:'beside',P:p}]);S.push([`${name(p)} was beside a ${{Planta:'plant',Mesa:'table',Caja:'box','Estantería':'bookshelf',Silla:'chair',Alfombra:'rug',Cama:'bed'}[obj(o)]||lcO(o)}.`,{t:'beside',P:p}]);}
    const dr=c.i-d.i, dc=c.j-d.j;
    if(dr<0){S.push([`${name(p)} estaba ${numEs[-dr]} fila${dr<-1?'s':''} al norte de ${name(q)}.`,{t:'rowDiff',P:p,Q:q}]);S.push([`${name(p)} was ${numEn[-dr]} row${dr<-1?'s':''} north of ${name(q)}.`,{t:'rowDiff',P:p,Q:q}]);S.push([`${name(p)} estaba más al norte que ${name(q)}.`,{t:'rowLess',P:p,Q:q}]);}
    if(dr>0){S.push([`${name(p)} estaba ${numEs[dr]} fila${dr>1?'s':''} al sur de ${name(q)}.`,{t:'rowDiff',P:p,Q:q}]);S.push([`${name(p)} was somewhere south of ${name(q)}.`,{t:'rowLess',P:q,Q:p}]);}
    if(dc<0){S.push([`${name(p)} estaba a la izquierda de ${name(q)}.`,{t:'colLess',P:p,Q:q}]);S.push([`${name(p)} was ${numEn[-dc]} column${dc<-1?'s':''} west of ${name(q)}.`,{t:'colDiff',P:p,Q:q}]);}
    if(dc>0){S.push([`${name(p)} estaba al este de ${name(q)}.`,{t:'colLess',P:q,Q:p}]);S.push([`${name(p)} estaba ${numEs[dc]} columna${dc>1?'s':''} al este de ${name(q)}.`,{t:'colDiff',P:p,Q:q}]);}
    if(c.r===d.r){S.push([`${name(p)} estaba en la misma habitación que ${name(q)}.`,{t:'sameRoom',P:p,Q:q}]);}
    else{S.push([`${name(p)} no estaba en la misma habitación que ${name(q)}.`,{t:'sameRoom',P:p,Q:q,neg:true}]);S.push([`${name(p)} was not in the same room as ${name(q)}.`,{t:'sameRoom',P:p,Q:q,neg:true}]);}
    if(W.nb(c).includes(d)){S.push([`${name(p)} estaba al lado de ${name(q)}.`,{t:'adjacent',P:p,Q:q}]);S.push([`${name(p)} was next to ${name(q)}.`,{t:'adjacent',P:p,Q:q}]);}
    const inRoom=T.filter(x=>x.r===c.r).length;
    { // same row / column as an object, corners and walls (truth computed here, independently of core.js)
      const objsInRow=[...new Set(W.cells.filter(e=>e.i===c.i&&e.o!=null).map(e=>e.o))], objsInCol=[...new Set(W.cells.filter(e=>e.j===c.j&&e.o!=null).map(e=>e.o))];
      if(objsInRow.length){const o=pick(objsInRow);S.push([`${name(p)} estaba en la misma fila que ${art[obj(o)]||'una'} ${lcO(o)}.`,{t:'rowWith',P:p}]);}
      if(objsInCol.length){const o=pick(objsInCol);S.push([`${name(p)} was in the same column as a ${lcO(o)}.`,{t:'colWith',P:p}]);}
      const outRoom=(a,b)=>{const i=c.i+a,j=c.j+b;return i<0||j<0||i>=n||j>=n||P.cellRoom[i][j]!==c.r;};
      if((outRoom(-1,0)||outRoom(1,0))&&(outRoom(0,-1)||outRoom(0,1))){S.push([`${name(p)} estaba en una esquina.`,{t:'corner',P:p}]);S.push([`${name(p)} was in a corner of the room.`,{t:'corner',P:p}]);}
      else S.push([`${name(p)} no estaba en una esquina.`,{t:'corner',P:p}]);
      if(outRoom(-1,0)||outRoom(1,0)||outRoom(0,-1)||outRoom(0,1))S.push([`${name(p)} estaba junto a una pared.`,{t:'edge',P:p}]);
      if((c.i===0||c.i===n-1)&&(c.j===0||c.j===n-1))S.push([`${name(p)} was in a corner of the house.`,{t:'corner',P:p}]);
      if(c.i===0||c.i===n-1||c.j===0||c.j===n-1)S.push([`${name(p)} estaba en el borde del tablero.`,{t:'edge',P:p}]); else S.push([`${name(p)} was not on the outer edge of the house.`,{t:'edge',P:p}]);
    }
    { // alternatives and “only”
      const R=P.rooms.length, other=pick([...Array(R).keys()].filter(r=>r!==c.r)), two=rnd()<.5?[c.r,other]:[other,c.r];
      S.push([`${name(p)} estaba en ${pick(['la','el'])} ${lcR(two[0])} o en ${pick(['la','el'])} ${lcR(two[1])}.`,{t:'room',P:p}]);
      S.push([`${name(p)} was in either the ${lcR(two[0])} or the ${lcR(two[1])}.`,{t:'room',P:p}]);
      const nots=[...Array(R).keys()].filter(r=>r!==c.r); if(nots.length>=2){const [x,y]=[pick(nots),pick(nots)]; if(x!==y) S.push([`${name(p)} no estaba ni en ${pick(['la','el'])} ${lcR(x)} ni en ${pick(['la','el'])} ${lcR(y)}.`,{t:'room',P:p}]);}
      if(c.o!=null&&W.occ(c)&&T.every((x,q)=>q===p||x.o!==c.o)){S.push([`${name(p)} era la única persona sobre ${art[obj(c.o)]||'una'} ${lcO(c.o)}.`,{t:'on',P:p}]);S.push([`Solo ${name(p)} estaba sobre ${art[obj(c.o)]||'una'} ${lcO(c.o)}.`,{t:'on',P:p}]);}
      if(T.every((x,q)=>q===p||x.r!==c.r)){S.push([`${name(p)} era la única persona en ${pick(['la','el'])} ${lcR(c.r)}.`,{t:'room',P:p}]);S.push([`${name(p)} estaba en ${pick(['la','el'])} ${lcR(c.r)}, solo.`,{t:'room',P:p}]);S.push([`${name(p)} was alone in the ${lcR(c.r)}.`,{t:'room',P:p}]);}
    }
    { const others=inRoom-1, vicHere=p!==W.V&&T[W.V].r===c.r;
      if(others>=1&&!vicHere){S.push([`${name(p)} estaba en ${pick(['la','el'])} ${lcR(c.r)} con ${others===1?'otro sospechoso':'otros '+numEs[others]+' sospechosos'}.`,{t:'company',P:p}]);S.push([`${name(p)} was with ${others===1?'another suspect':numEn[others]+' other suspects'}.`,{t:'company',P:p}]);}
      if(others>=1){S.push([`${name(p)} estaba con ${others===1?'otra persona':numEs[others]+' personas más'}.`,{t:'company',P:p}]);S.push([`${name(p)} was in the ${lcR(c.r)} with ${others===1?'one other person':numEn[others]+' other people'}.`,{t:'company',P:p}]);}
    }
    if(inRoom===1){S.push([`${name(p)} estaba sola.`,{t:'alone',P:p}]);S.push([`${name(p)} was alone.`,{t:'alone',P:p}]);}
    if(inRoom===2){const o2=T.findIndex((x,k)=>k!==p&&x.r===c.r);S.push([`${name(p)} estaba a solas con ${name(o2)}.`,{t:'aloneWith',P:p,Q:o2}]);S.push([`${name(p)} was alone with ${name(o2)}.`,{t:'aloneWith',P:p,Q:o2}]);}
    for(const [s,exp] of S){
      total++;
      const r=CP.parse(s,P); if(!r.clues.length){unparsed++;bad.push(['UNPARSED',s]);continue;}
      const X=Core.prepare({...P,clues:r.clues});
      for(const k of X.clues){
        const TX=T.map(c=>X.at(c.i,c.j)); const holds=Core.check(X,k,TX);
        const who=[k.P,k.Q].filter(x=>x!=null).sort().join(), want=[exp.P,exp.Q].filter(x=>x!=null).sort().join();
        if(!holds||who!==want||(k.t!==exp.t&&!(exp.t==='company'&&k.t==='room')&&!(exp.t==='room'&&k.t==='alone'))) bad.push([!holds?'FALSE':'WRONG',s,JSON.stringify(r.clues.map(({src,...z})=>z))]);
      }
    }
  }
}
  return { total, bad };
}
let fails = 0;
for (const [label, P] of [
  ['example case', base],
  ['one-letter names (A, B, C, D, E, V)', { ...base, people: ['A', 'B', 'C', 'D', 'E', 'V'].map(name => ({ name })) }],
  ['names that are also words (El, La, De, On, The, Al)', { ...base, people: ['El', 'La', 'De', 'On', 'The', 'Al'].map(name => ({ name })) }]
]) {
  const { total, bad } = run(P, 60);
  if (bad.length) { fails++; console.error(`FAIL: interpreter, ${label}: ${bad.length} of ${total} sentences wrong` + bad.slice(0, 8).map(b => '\n    · ' + b.join('  ')).join('')); }
  else console.log(`ok - interpreter, ${label}: ${total} true sentences, all parsed into correct constraints`);
}
if (fails) process.exitCode = 1;
