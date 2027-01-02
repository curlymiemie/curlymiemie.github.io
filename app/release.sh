# 正式版裝進模擬器，打開後要活著、沒有當機
set -euo pipefail
I=io.github.curlymiemie.six
adb install -r out/universal.apk
adb logcat -c
adb shell monkey -p $I -c android.intent.category.LAUNCHER 1 >/dev/null
sleep 25
adb logcat -d > out/log.txt
grep -E "FATAL EXCEPTION|ANR in $I" out/log.txt && { echo "::error::正式版當掉了"; exit 1; }
adb shell pidof $I >/dev/null
adb shell dumpsys activity activities | grep -m1 -E "(ResumedActivity|topResumedActivity).*$I"
grep -E "Capacitor.*(Loading app|Console)|chromium.*CONSOLE" out/log.txt | tail -5 || true
echo "檢查｜正式版打得開，沒有當機"
# 在首頁按返回鍵：縮到背景，但沒有被關掉
adb shell input keyevent 4; sleep 3
if adb shell dumpsys activity activities | grep -m1 -E "(ResumedActivity|topResumedActivity).*$I"; then echo "::error::按返回鍵沒反應"; exit 1; fi
adb shell pidof $I >/dev/null
echo "檢查｜首頁按返回鍵會縮到背景"
