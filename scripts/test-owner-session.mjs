import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {JSDOM} from 'jsdom';
const source=fs.readFileSync('public/owner.html','utf8');
const code=source.slice(source.indexOf('async function checkSessionInner()'),source.indexOf('$("requestPasswordReset").addEventListener'));
async function signedOut(error){
 const dom=new JSDOM('<div id="authPanel" class="hidden"></div><div id="adminPanel"></div>',{runScripts:'outside-only'}),w=dom.window;let message;
 w.$=id=>w.document.getElementById(id);w.setStatus=(id,text,isError)=>message={text,isError};w.supabaseClient={auth:{getUser:async()=>({data:{user:null},error})}};w.cfg={ownerEmail:'owner@example.com'};w.eval(code+';window.checkSessionInner=checkSessionInner;');await w.checkSessionInner();const result={message,auth:w.$('authPanel').classList.contains('hidden'),admin:w.$('adminPanel').classList.contains('hidden')};w.close();return result;
}
test('a new preview session asks for sign-in without showing a connection failure',async()=>{
 const result=await signedOut({name:'AuthSessionMissingError',message:'Auth session missing!'});assert.match(result.message.text,/Sign in with your portfolio owner password/);assert.equal(result.message.isError,undefined);assert.equal(result.auth,false);assert.equal(result.admin,true);
});
test('session network failures remain visible and keep the workspace protected',async()=>{
 const result=await signedOut({message:'Network unavailable'});assert.match(result.message.text,/Network unavailable/);assert.equal(result.message.isError,true);assert.equal(result.admin,true);
});
