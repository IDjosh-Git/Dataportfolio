// Storage contract shared by future R2 API and migration. No credentials are stored here.
export const PUBLIC_BUCKET='portfolio-media';
export const PRIVATE_BUCKET='portfolio-ai-private';
const imageTypes=Object.freeze({png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',avif:'image/avif'});
const privateTypes=Object.freeze({...imageTypes,pdf:'application/pdf',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',csv:'text/csv',txt:'text/plain',md:'text/markdown'});
const uuid=/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
const segment=/^[a-zA-Z0-9_-][a-zA-Z0-9_.-]{0,179}$/;
export function validKey(path){
 return typeof path==='string'&&path.length<=512&&path.split('/').every(p=>segment.test(p)&&p!=='.'&&p!=='..');
}
export function publicObject(path,mime,size){
 if(!validKey(path))throw Error('Invalid object key');
 const parts=path.split('/'),folder=parts[0],ext=parts.at(-1).split('.').at(-1).toLowerCase();
 const expected=folder==='reports'&&ext==='pdf'?'application/pdf':imageTypes[ext];
 if(!['covers','gallery','reports','profile','branding','certifications','badges'].includes(folder)||parts.length<2||!expected||mime!==expected)throw Error('Invalid public media type or folder');
 const max=(folder==='reports'?20:folder==='branding'?2:5)*1024*1024;
 if(!Number.isSafeInteger(size)||size<1||size>max)throw Error('Invalid public media size');
 return {bucket:PUBLIC_BUCKET,key:'published/'+path,mime,size};
}
export function privateObject(owner,path,mime,size){
 if(!uuid.test(owner)||!validKey(path))throw Error('Invalid private object key');
 const parts=path.split('/'),ext=parts.at(-1).split('.').at(-1).toLowerCase();
 if(parts.length!==3||parts[0]!==owner||!uuid.test(parts[1])||!Object.hasOwn(privateTypes,ext)||privateTypes[ext]!==mime)throw Error('Invalid private media type or owner');
 if(!Number.isSafeInteger(size)||size<1||size>15_000_000)throw Error('Invalid private media size');
 return {bucket:PRIVATE_BUCKET,key:'sources/'+path,mime,size};
}
export function objectURL(origin,key){
 const u=new URL(origin);if(u.protocol!=='https:'||u.username||u.password||u.pathname!=='/'||u.search||u.hash||!validKey(key)||!key.startsWith('published/'))throw Error('Invalid public media URL');
 return u.origin+'/'+key.split('/').map(encodeURIComponent).join('/');
}
