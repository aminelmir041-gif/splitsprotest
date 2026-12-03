const path=require('node:path');
const {buildSync}=require('esbuild');
buildSync({entryPoints:['wordpress-stage/prerender.jsx'],outfile:'wordpress-stage/prerender.bundle.cjs',bundle:true,platform:'node',format:'cjs',jsx:'automatic',packages:'external',loader:{'.js':'jsx','.css':'empty','.png':'dataurl','.webp':'dataurl','.jpg':'dataurl','.svg':'dataurl'},alias:{'@':path.resolve('src')},define:{'process.env.NODE_ENV':'"production"','process.env.PUBLIC_URL':'""'}});
require('./prerender.bundle.cjs');
