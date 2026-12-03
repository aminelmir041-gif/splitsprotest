const postcss=require('postcss');
const selectorParser=require('postcss-selector-parser');
module.exports=function criticalCss(css, markup) {
 const aboveFold=markup.split('aria-label="Why homeowners trust SplitsPro"')[0];
 const classes=new Set([...aboveFold.matchAll(/\bclass="([^"]*)"/g)].flatMap(m=>m[1].split(/\s+/)));
 const ast=postcss.parse(css);
 ast.walkRules(rule=>{
  if(rule.parent?.type==='atrule'&&/keyframes$/i.test(rule.parent.name))return;
  try{
   const parsed=selectorParser().astSync(rule.selector);
   const keep=parsed.nodes.filter(sel=>{
    const names=[];sel.walkClasses(c=>names.push(c.value));
    return !names.length||names.some(name=>classes.has(name));
   });
   if(!keep.length)rule.remove();else rule.selector=keep.map(s=>s.toString()).join(',');
  }catch(e){/* Preserve any unfamiliar selectors for correctness. */}
 });
 ast.walkAtRules(at=>{if(at.nodes&&at.nodes.length===0)at.remove();});
 return ast.toString().replace(/\/\*# sourceMappingURL=.*?\*\//g,'');
};
