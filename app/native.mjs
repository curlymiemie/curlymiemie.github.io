// cap add 之後執行：設定版本號和商店需要的欄位。用法：node native.mjs android|ios
import fs from 'node:fs';
const ver = JSON.parse(fs.readFileSync('package.json')).version, code = process.env.GITHUB_RUN_NUMBER || '1';
const edit = (f, list) => {
  let s = fs.readFileSync(f, 'utf8');
  for (const [a, b] of list) { if (!s.match(a)) throw new Error(f + ' 找不到：' + a); s = s.replace(a, b); }
  fs.writeFileSync(f, s);
};
if (process.argv[2] === 'android') {
  edit('android/app/build.gradle', [[/versionCode 1\b/, 'versionCode ' + code], [/versionName "1\.0"/, `versionName "${ver}"`]]);
  // 邀請連結 miemie6:// 會打開 App
  edit('android/app/src/main/AndroidManifest.xml', [[/<\/activity>/, '    <intent-filter>\n                <action android:name="android.intent.action.VIEW" />\n                <category android:name="android.intent.category.DEFAULT" />\n                <category android:name="android.intent.category.BROWSABLE" />\n                <data android:scheme="miemie6" />\n            </intent-filter>\n        </activity>']]);
} else {
  edit('ios/App/App.xcodeproj/project.pbxproj', [[/CURRENT_PROJECT_VERSION = 1;/g, `CURRENT_PROJECT_VERSION = ${code};`], [/MARKETING_VERSION = 1\.0;/g, `MARKETING_VERSION = ${ver};`]]);
  // 只用系統內建的加密連線，送審時不用再填出口管制問卷
  edit('ios/App/App/Info.plist', [[/<key>CFBundleDevelopmentRegion<\/key>\s*<string>en<\/string>/, '<key>CFBundleDevelopmentRegion</key>\n\t<string>zh-Hant</string>\n\t<key>CFBundleLocalizations</key>\n\t<array><string>zh-Hant</string><string>en</string><string>ja</string></array>\n\t<key>CFBundleURLTypes</key>\n\t<array><dict><key>CFBundleURLName</key><string>io.github.curlymiemie.six</string><key>CFBundleURLSchemes</key><array><string>miemie6</string></array></dict></array>\n\t<key>ITSAppUsesNonExemptEncryption</key>\n\t<false/>'], [/<string>armv7<\/string>/, '<string>arm64</string>']]);
}
