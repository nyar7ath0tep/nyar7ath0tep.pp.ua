import {createRoot,createElement,useState} from '@wordpress/element';
import {createBlock,parse,serialize,setDefaultBlockName,setGroupingBlockName,setUnregisteredTypeHandlerName} from '@wordpress/blocks';
import {init as block_paragraph} from '@wordpress/block-library/build-module/paragraph/index.mjs';
import {init as block_heading} from '@wordpress/block-library/build-module/heading/index.mjs';
import {init as block_image} from '@wordpress/block-library/build-module/image/index.mjs';
import {init as block_gallery} from '@wordpress/block-library/build-module/gallery/index.mjs';
import {init as block_columns} from '@wordpress/block-library/build-module/columns/index.mjs';
import {init as block_column} from '@wordpress/block-library/build-module/column/index.mjs';
import {init as block_quote} from '@wordpress/block-library/build-module/quote/index.mjs';
import {init as block_list} from '@wordpress/block-library/build-module/list/index.mjs';
import {init as block_list_item} from '@wordpress/block-library/build-module/list-item/index.mjs';
import {init as block_separator} from '@wordpress/block-library/build-module/separator/index.mjs';
import {init as block_buttons} from '@wordpress/block-library/build-module/buttons/index.mjs';
import {init as block_button} from '@wordpress/block-library/build-module/button/index.mjs';
import {init as block_spacer} from '@wordpress/block-library/build-module/spacer/index.mjs';
import {init as block_group} from '@wordpress/block-library/build-module/group/index.mjs';
import {init as block_table} from '@wordpress/block-library/build-module/table/index.mjs';
import {init as block_missing} from '@wordpress/block-library/build-module/missing/index.mjs';
import {BlockEditorProvider,BlockList,BlockTools,BlockInspector,BlockBreadcrumb,BlockPopover,Inserter,BlockPreview} from '@wordpress/block-editor';
import {SlotFillProvider,Popover} from '@wordpress/components';
import {addFilter} from '@wordpress/hooks';
import {setLocaleData} from '@wordpress/i18n';
import '@wordpress/components/build-style/style.css';
import '@wordpress/block-editor/build-style/style.css';
import '@wordpress/block-library/build-style/style.css';
import '@wordpress/block-library/build-style/editor.css';
import '@wordpress/block-editor/build-style/content.css';
import '@wordpress/block-library/build-style/theme.css';
import '@wordpress/interface/build-style/style.css';
import {articleBlocks} from './post-source.mjs';
import {previewStyles} from './preview-styles.mjs';
import './style.css';
setLocaleData({'':{lang:'uk',domain:'default'},'Paragraph':['Абзац'],'Heading':['Заголовок'],'Image':['Зображення'],'Gallery':['Галерея'],'Columns':['Колонки'],'Column':['Колонка'],'Block':['Блок'],'Add block':['Додати блок'],'Upload':['Завантажити'],'Media Library':['Медіатека'],'Insert from URL':['З URL'],'Move up':['Вгору'],'Move down':['Вниз'],'Block settings':['Налаштування блоку'],'Drag':['Перетягнути'],'Change text alignment':['Вирівнювання'],'Settings':['Налаштування'],'No block selected.':['Виберіть блок.'],'Preview':['Перегляд']},'default');
const cfg=JSON.parse(document.getElementById('gb-settings').value);const {cover,postId,entries}=cfg;const initialLang=['uk','ru','en'].includes(cfg.lang)?cfg.lang:'uk';
const app=document.getElementById('gb-root');
const allowed=['paragraph','heading','image','gallery','columns','column','quote','list','list-item','separator','buttons','button','spacer','group','table'].map(x=>'core/'+x);
[block_paragraph,block_heading,block_image,block_gallery,block_columns,block_column,block_quote,block_list,block_list_item,block_separator,block_buttons,block_button,block_spacer,block_group,block_table,block_missing].forEach(register=>register());setDefaultBlockName('core/paragraph');setGroupingBlockName('core/group');setUnregisteredTypeHandlerName('core/missing');
const paragraph=content=>createBlock('core/paragraph',{content});
const image=url=>createBlock('core/image',{url,alt:'Пробна фотографія'});
const col=text=>createBlock('core/column',{},[paragraph(text)]);
const columns=()=>createBlock('core/columns',{},[col('Перша колонка. Додайте текст або фото.'),col('Друга колонка. Її можна переставити або розширити.')]);
const gallery=()=>createBlock('core/gallery',{columns:2},cover?[image(cover),image(cover)]:[]);
const initial=()=>[createBlock('core/heading',{content:'Сторінка з блоків',level:2}),paragraph('Це пробна сторінка. Виберіть блок, щоб змінити його налаштування або перемістити вище чи нижче.'),columns(),gallery()];
const storage=postId?'nyar-gutenberg-thought-v1:'+postId:'nyar-gutenberg-page-lab-v1';
function read(lang){try{const raw=localStorage.getItem(storage+':'+lang);if(raw)return parse(raw);}catch{}return postId?articleBlocks(createBlock,entries?.[lang]??{}):initial();}
function bytesToImage(file){
 return new Promise(async (resolve,reject)=>{
  try{
   if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024)throw new Error('Непідтримуваний тип або розмір фото.');
   const img=await createImageBitmap(file);let url;
   try{const c=document.createElement('canvas'),s=Math.min(1,1000/Math.max(img.width,img.height));c.width=Math.max(1,Math.round(img.width*s));c.height=Math.max(1,Math.round(img.height*s));const ctx=c.getContext('2d');ctx.fillStyle='#201a2c';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);url=c.toDataURL('image/jpeg',.72);}finally{img.close();}
   if(url.length>500000)throw new Error('Фото завелике.');
   resolve({url,alt:file.name.replace(/\.[^.]+$/,'')});
  }catch(e){reject(e);}
 });
}
const mediaUpload=async({filesList,onFileChange,onError})=>{try{onFileChange(await Promise.all([...filesList].slice(0,6).map(bytesToImage)));}catch(e){onError?.(e.message);}};
function LocalUpload({render,multiple,onSelect,allowedTypes,mode}) {
 if(!render)return null;
 return render({open:()=>{
  const i=document.createElement('input');i.type='file';i.accept='image/jpeg,image/png,image/webp';i.multiple=Boolean(multiple);
  i.addEventListener('change',async()=>{if(!i.files?.length)return;await mediaUpload({filesList:i.files,onFileChange:items=>onSelect(multiple?items:items[0]),onError:m=>alert(m)});});i.click();
 }});
}
addFilter('editor.MediaUpload','nyar/lab-media',()=>LocalUpload);
const settings={allowedBlockTypes:allowed,hasFixedToolbar:false,mediaUpload,canUserUseUnfilteredHTML:false,codeEditingEnabled:false,enableOpenverseMediaCategory:false,disableCustomColors:false,__experimentalFeatures:{color:{custom:true},typography:{customFontSize:true}}};
function App(){
 const [lang,setLang]=useState(initialLang),[blocks,setBlocks]=useState(()=>read(initialLang)),[msg,setMsg]=useState(''),[view,setView]=useState(false),[sidebar,setSidebar]=useState(true);
 const save=()=>{try{localStorage.setItem(storage+':'+lang,serialize(blocks));setMsg('Пробну сторінку збережено в цьому браузері.');return true;}catch{setMsg('Не вдалося зберегти. Спробуйте менше фото.');return false;}};
 const switchLang=e=>{if(!save())return;const next=e.target.value;setLang(next);setBlocks(read(next));setMsg('Відкрито окрему копію цією мовою.');};
 return <><header className="gb-top"><a href={postId?'/admin/edit/'+postId:'/admin/thoughts'}>{postId?'← До запису':'← До редакції'}</a><div><h1>{postId?(entries?.[lang]?.title||'Пробна думка'):'Пробна сторінка · Gutenberg'}</h1><p>{postId?'Пробна копія цієї «Думки» в Gutenberg. Чернетки зберігаються окремо для кожної мови в цьому браузері.':'Окрема копія. Публічний сайт не змінюється.'}</p></div></header>
 <section className="gb-actions" aria-label="Дії зі сторінкою"><label>Мова <select aria-label="Мова сторінки" value={lang} onChange={switchLang}><option value="uk">Українська</option><option value="ru">Русский</option><option value="en">English</option></select></label>
 <button onClick={()=>setBlocks(b=>[...b,columns()])}>+ Колонки</button><button onClick={()=>setBlocks(b=>[...b,gallery()])}>+ Галерея</button>
 <button aria-pressed={sidebar} onClick={()=>setSidebar(!sidebar)}>Налаштування</button><button aria-pressed={view} onClick={()=>setView(!view)}>{view?'До редагування':'Передперегляд'}</button>
 <button className="gb-primary" onClick={save}>Зберегти копію</button><span role="status" className="gb-status">{msg}</span></section>
 <SlotFillProvider><BlockEditorProvider key={lang} value={blocks} onInput={setBlocks} onChange={setBlocks} settings={settings}>
  {view?<article className="gb-paper gb-preview editor-styles-wrapper"><BlockPreview blocks={blocks} viewportWidth={850} additionalStyles={previewStyles}/></article>:
   <div className={'gb-workspace'+(sidebar?' gb-with-sidebar':'')}>
    <section className="gb-paper" aria-label="Блоки сторінки"><div className="gb-insert"><Inserter position="bottom right"/></div><BlockTools><div className="editor-styles-wrapper"><BlockList/></div></BlockTools><BlockBreadcrumb rootLabelText="Сторінка"/><BlockPopover/></section>
    {sidebar&&<aside className="gb-inspector"><h2>Налаштування блока</h2><BlockInspector/></aside>}
   </div>}
  <Popover.Slot/>
 </BlockEditorProvider></SlotFillProvider></>;
}
createRoot(app).render(<App/>);
