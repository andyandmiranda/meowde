const {defineConfig}=require("playwright/test");
// Checks the bundled iOS web content (native-web/) in a browser. Build it first: pnpm native:web
module.exports=defineConfig({
 testDir:"./tests",testMatch:/.*\.spec\.cjs$/,timeout:120000,workers:1,reporter:[["list"]],
 outputDir:"../artifacts/native-test-results",
 use:{browserName:process.env.MEOWDE_TEST_BROWSER||"chromium",baseURL:"http://127.0.0.1:4174",screenshot:"only-on-failure",trace:"off"},
 webServer:{command:"node tools/native/serve-native-web.cjs",cwd:"..",url:"http://127.0.0.1:4174",reuseExistingServer:false},
});
