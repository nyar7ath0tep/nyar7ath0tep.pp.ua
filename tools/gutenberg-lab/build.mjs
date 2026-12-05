import esbuild from 'esbuild';
await esbuild.build({entryPoints:['app.jsx'],bundle:true,jsx:'automatic',minify:true,legalComments:'eof',format:'esm',target:'es2022',outfile:'gb.js',define:{'process.env.NODE_ENV':'"production"'},loader:{'.woff2':'dataurl','.png':'dataurl','.svg':'dataurl'},plugins:[{name:'exclude-unused-wp-media-transcoders',setup(b){
 b.onLoad({filter:/node_modules\/\@wordpress\/(?:vips|video-conversion)\/build-module\/worker-code\.mjs$/},()=>({contents:'export const workerCode = ""',loader:'js'}));
}}]});
