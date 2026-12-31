const c=require('../bob-core.js');const m=c.generateMaps(20);let bad=0;
m.forEach((p,i)=>{const v=c.validatePlan(p);console.log((i+1)+'. '+p.name+' rooms='+v.rooms+' area='+v.area+' coverage='+v.coverage.toFixed(2)+' doors='+v.doors+' windows='+v.windows+' ok='+v.ok+(v.errors.length?' ERR '+v.errors.join(';'):''));if(v.ok===false)bad++;const bob=c.toBobScript(p);if(bob.includes('box(')===false)bad++;});
console.log('RESULT '+(20-bad)+'/20 maps passed');process.exit(bad?1:0);
