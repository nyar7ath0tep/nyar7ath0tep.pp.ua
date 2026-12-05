import { copyFile, mkdir, readFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
const src=new URL('../node_modules/tinymce/',import.meta.url);
const dest=new URL('../dist/assets/tinymce-lab-v1/',import.meta.url);
const pkg=JSON.parse(await readFile(new URL('package.json',src),'utf8'));
if(pkg.version!=='8.11.1')throw Error('Unexpected TinyMCE build dependency');
const list=['tinymce.min.js','icons/default/icons.min.js','themes/silver/theme.min.js','models/dom/model.min.js','skins/ui/oxide-dark/skin.min.css','skins/ui/oxide-dark/content.min.css','skins/content/dark/content.min.css','plugins/lists/plugin.min.js','plugins/link/plugin.min.js','license.md','notices.txt'];
for(const name of list){
 const target=new URL(name==='license.md'?'license.txt':name,dest);
 await mkdir(dirname(fileURLToPath(target)),{recursive:true});
 await copyFile(new URL(name,src),target);
}
console.log('TinyMCE admin lab assets copied.');
