# 模擬器很慢時，它自己的桌面會當掉，提示視窗蓋住遊戲：把桌面關掉，提示就會消失
clr() { for i in 1 2 3 4 5; do adb shell dumpsys window | grep mCurrentFocus | grep -q "$I" && return 0; adb shell am force-stop com.google.android.apps.nexuslauncher; sleep 3; done; adb shell dumpsys window | grep mCurrentFocus; echo "::error::遊戲不在最前面"; return 1; }
