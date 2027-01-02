set -e
mkdir -p shots
# 模擬器自己的桌面有時會當掉，跳出提示蓋住遊戲；不要顯示（遊戲自己當掉，上面下面都另外有查）
adb shell settings put global hide_error_dialogs 1
adb shell cmd overlay enable com.android.internal.systemui.navbar.threebutton || true
adb install -r android/app/build/outputs/apk/debug/app-debug.apk
adb logcat -c
adb shell am start -W -n io.github.curlymiemie.six/.MainActivity
sleep 20; adb exec-out screencap -p > shots/android-1.png
adb forward tcp:9222 localabstract:webview_devtools_remote_$(adb shell pidof io.github.curlymiemie.six | tr -d '\r')
node bars.mjs
node check.mjs
# 真的點一次邀請連結，要直接到連線畫面而且房間碼填好（開著的時候、關掉的時候都試）
adb shell "am start -W -a android.intent.action.VIEW -d 'miemie6://join?r=ABC234'"; sleep 4; node invite.mjs ABC234
adb shell am force-stop io.github.curlymiemie.six
adb shell "am start -W -a android.intent.action.VIEW -d 'miemie6://join?r=QWE567'"; sleep 15
adb forward tcp:9222 localabstract:webview_devtools_remote_$(adb shell pidof io.github.curlymiemie.six | tr -d '\r')
node invite.mjs QWE567
I=io.github.curlymiemie.six; . ./clr.sh; clr
node back.mjs
# 模擬器偶爾會自己斷線，重新接上再拍
adb reconnect offline || true; timeout 60 adb wait-for-device
adb exec-out screencap -p > shots/android-2.png
adb logcat -d | grep -E "FATAL|Capacitor/Console" | tail -20 || true
adb shell pidof io.github.curlymiemie.six
