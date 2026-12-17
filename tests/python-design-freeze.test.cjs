'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const frozen={
  "v413-core.js": "85ba2f9d48a312a9df88dd8407522bd5a0d5de19",
  "v414-screens.js": "dc6a94519be1b06a8601ae6e476a044b8ac07b71",
  "v420-profile.js": "4403875029831566a75318c6fe11686bc6b08da7",
  "assets/python-lab.js": "dbcaef2e46750dab2ad4e92b5f65eac86a38ff9f",
  "assets/learning-surface-ui.css": "954c20f7ebd4770b74b8e681c8008cc67d9ac0d6",
  "assets/practice-theme-unified.css": "7f29961087db61fe806f85584cd24c3830d55cd1",
  "v442-map-touch.js": "8f2e3ca79ba02ff7ef727f0b5509e8ea2ab2a19f",
  "assets/meowde-unified-app-shell.css": "d7e9e3264da9e4b4706418113e86a2fde01c9949"
};
test('Python UI source blobs exactly match eab31c4',()=>{for(const [path,expected] of Object.entries(frozen)){const b=fs.readFileSync(path);const actual=crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');assert.equal(actual,expected,path);}});
test('Python entries do not load replacement surface',()=>{for(const path of ['index.html','python-lab.html'])assert.doesNotMatch(fs.readFileSync(path,'utf8'),/meowde-surface\.(?:js|css)/);});
