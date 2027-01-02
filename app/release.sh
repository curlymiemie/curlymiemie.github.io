# 正式版裝進模擬器，打開後要活著、沒有當機
set -euo pipefail
I=io.github.curlymiemie.six
adb install -r out/universal.apk
# 模擬器自己的桌面有時會當掉，跳出提示蓋住遊戲；不要顯示（遊戲自己當掉，上面下面都另外有查）
adb shell settings put global hide_error_dialogs 1
adb shell cmd overlay enable com.android.internal.systemui.navbar.threebutton || true
adb logcat -c
adb shell monkey -p $I -c android.intent.category.LAUNCHER 1 >/dev/null
sleep 25
adb logcat -d > out/log.txt
grep -E "FATAL EXCEPTION|ANR in $I" out/log.txt && { echo "::error::正式版當掉了"; exit 1; }
adb shell pidof $I >/dev/null
adb shell dumpsys activity activities | grep -m1 -E "(ResumedActivity|topResumedActivity).*$I"
grep -E "Capacitor.*(Loading app|Console)|chromium.*CONSOLE" out/log.txt | tail -5 || true
echo "檢查｜正式版打得開，沒有當機"
node bars.mjs
# 在首頁按返回鍵：縮到背景，但沒有被關掉
f() { adb shell dumpsys window | grep -m1 mCurrentFocus; }
echo "檢查｜按之前 $(f)"
# 模擬器很慢時，系統自己的提示會蓋在上面，先把它關掉
for i in 1 2 3; do f | grep -q "$I" && break; adb shell input keyevent 4; sleep 3; done
adb shell input keyevent 4; sleep 3
echo "檢查｜按之後 $(f)"
if adb shell dumpsys activity activities | grep -m1 -E "(ResumedActivity|topResumedActivity).*$I"; then echo "::error::按返回鍵沒反應"; exit 1; fi
adb shell pidof $I >/dev/null
echo "檢查｜首頁按返回鍵會縮到背景"
adb logcat -d > out/log2.txt
if grep -E "FATAL EXCEPTION|ANR in $I" out/log2.txt; then echo "::error::正式版當掉了"; exit 1; fi
