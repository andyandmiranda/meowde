'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const s=fs.readFileSync('v413-core.js','utf8');
test('learning map lists every Python unit and places review after lesson trail',()=>{
 const map=s.slice(s.indexOf('  renderMap=function(){'),s.indexOf('  window.__MEOWDE_CANONICAL_LEARN_RENDERER__'));
 for(const unit of ['Python 기초','입력과 조건','컬렉션·반복·함수','문자열·딕셔너리·데이터','05 예외·모듈·파일','06 객체·상태·프로젝트'])assert.ok(map.includes(unit),unit);
 const tabs=map.indexOf('<div class="unit-tabs">');
 assert.match(map,/MeowdeSurface\.path\(/);
 const trail=map.indexOf('${nodes}');
 const review=map.indexOf('data-map-secondary-action');
 assert.ok(tabs>=0&&tabs<trail&&trail<review,'unit tabs and trail must precede secondary review');
 assert.match(map,/단원 \$\{S\.unit\+1\}\/\$\{unitCount\}/);
 assert.match(map,/레슨 \$\{start\+1\}/);
});
