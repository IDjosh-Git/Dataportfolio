import test from 'node:test';
import assert from 'node:assert/strict';
import {providerError} from '../lib/project-analysis.mjs';

test('free-tier daily quota is non-retryable and does not require billing',()=>{
 const error=providerError(429,{error:{message:'Free tier daily quota exceeded'}});
 assert.equal(error.code,'quota');
 assert.equal(error.fatal,true);
 assert.equal(error.retryable,false);
 assert.match(error.message,/No paid upgrade is required/);
});
test('temporary rate limits remain retryable',()=>{
 const error=providerError(429,{error:{message:'Too many requests; retry later'}});
 assert.equal(error.code,'rate_limit');
 assert.equal(error.retryable,true);
});
test('invalid API key fails immediately',()=>{
 const error=providerError(400,{error:{message:'API key not valid'}});
 assert.equal(error.code,'api_key');
 assert.equal(error.fatal,true);
 assert.equal(error.retryable,false);
});
