import {createHash} from 'node:crypto';
const origin='https://portfolio-media.esoterikjoshua-801.workers.dev';
const paths=[
['/assets/hero-analytics-workspace.webp',89764,'image/webp','8ffee8ccb206d512181c132dfa3cf816f45f20bb50e4ba3d96687d19e1d58da7'],
['/assets/hero-workspace.webp',55960,'image/webp','21130abd84195f187cd39118aeb71982b666c34f37b97f9a24a2289ad0f0d8fe'],
['/assets/josh-loader-logo.webp',27698,'image/webp','a69543aebb68554104a392836c0c9390444e8b973fe8b5563e39e9f26525e30b'],
['/assets/pwa-icon-192.png',18752,'image/png','cb78b7d2b5cb3a8f2b38edc422296f6ae86f0702d6f354da3d5fb495ece88c3a'],
['/published/0605fb401481c189764904132057c87a1f45b4ec78ee626bb5ae792a26aa8a79.png',77,'image/png','0605fb401481c189764904132057c87a1f45b4ec78ee626bb5ae792a26aa8a79']];
for(const [path,size,mime,sha] of paths){
 try{const r=await fetch(origin+path,{redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});let verified=false;if(r.ok){const b=Buffer.from(await r.arrayBuffer());verified=b.length===size&&r.headers.get('content-type')?.split(';')[0]===mime&&createHash('sha256').update(b).digest('hex')===sha;}console.log('CDN_PROBE '+path+' HTTP '+r.status+' verified='+verified);}
 catch{console.log('CDN_PROBE '+path+' unreachable');}
}
