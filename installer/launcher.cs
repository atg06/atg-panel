// ATG Panel.exe launcher (portable). Build:
//   csc /nologo /target:winexe /optimize /win32icon:assets\atg-panel.ico /r:System.Windows.Forms.dll /out:"ATG Panel.exe" installer\launcher.cs
// Starts the bundled node.exe with bin\atg-panel.js, logs everything to %LOCALAPPDATA%\atg06\atg-panel-launch.log
// and shows a message box (Turkish or English) if the program fails to start.
using System;
using System.Diagnostics;
using System.Globalization;
using System.IO;
using System.Reflection;
using System.Net.Sockets;
using System.Runtime.InteropServices;
using System.Text;
using System.Threading;
using System.Windows.Forms;

static class L {
  delegate bool EnumCb(IntPtr h, IntPtr l);
  [DllImport("user32.dll")] static extern bool EnumWindows(EnumCb cb, IntPtr l);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetWindowText(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll", CharSet = CharSet.Unicode)] static extern int GetClassName(IntPtr h, StringBuilder s, int n);
  [DllImport("user32.dll")] static extern bool IsWindowVisible(IntPtr h);
  [DllImport("user32.dll")] static extern bool IsIconic(IntPtr h);
  [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int cmd);
  [DllImport("user32.dll")] static extern bool SetForegroundWindow(IntPtr h);
  // Finds an open panel window (title "ATG Panel", a Chromium window) and brings it to the front.
  static bool ServerUp() {
    try { using (var t = new TcpClient()) { var r = t.BeginConnect("127.0.0.1", 47821, null, null); return r.AsyncWaitHandle.WaitOne(700) && t.Connected; } } catch { return false; }
  }
  static bool FocusPanelWindow() {
    IntPtr found = IntPtr.Zero;
    EnumWindows((h, l) => {
      if (!IsWindowVisible(h)) return true;
      var t = new StringBuilder(64); GetWindowText(h, t, 64);
      if (t.ToString() != "ATG Panel") return true;
      var c = new StringBuilder(64); GetClassName(h, c, 64);
      if (c.ToString() != "Chrome_WidgetWin_1") return true;
      found = h; return false;
    }, IntPtr.Zero);
    if (found == IntPtr.Zero) return false;
    if (IsIconic(found)) ShowWindow(found, 9);
    SetForegroundWindow(found);
    return true;
  }
  static string log, nlog;
  static Mutex mtx;   // static: must stay alive until the process exits
  static bool tr = CultureInfo.CurrentUICulture.TwoLetterISOLanguageName == "tr";
  static void Note(string s) { try { using (var f = new FileStream(log, FileMode.Append, FileAccess.Write, FileShare.ReadWrite | FileShare.Delete)) { var b = Encoding.UTF8.GetBytes(DateTime.Now.ToString("yyyy-MM-dd HH:mm:ss") + " [launcher] " + s + "\r\n"); f.Write(b, 0, b.Length); } } catch { } }
  static void Fail(string tre, string en, string detail) {
    Note("FAILED: " + en + " " + detail);
    MessageBox.Show((tr ? tre : en) + (detail.Length > 0 ? "\n\n" + detail : "") + "\n\n" + (tr ? "Kayit dosyasi: " : "Log file: ") + (nlog ?? log), "ATG Panel", MessageBoxButtons.OK, MessageBoxIcon.Error);
  }
  static string ReadNode() { try { using (var f = new FileStream(nlog, FileMode.Open, FileAccess.Read, FileShare.ReadWrite | FileShare.Delete)) using (var r = new StreamReader(f, Encoding.UTF8)) return r.ReadToEnd(); } catch { return ""; } }
  static string Tail(int n) {
    try { var lines = ReadNode().Split(new[] { "\r\n", "\n" }, StringSplitOptions.RemoveEmptyEntries); var sb = new StringBuilder(); for (int i = Math.Max(0, lines.Length - n); i < lines.Length; i++) sb.AppendLine(lines[i]); return sb.ToString().Trim(); } catch { return ""; }
  }
  static void Main() {
    string d = Path.GetDirectoryName(Assembly.GetExecutingAssembly().Location);
    string dir = Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData), "atg06");
    try { Directory.CreateDirectory(dir); } catch { }
    log = Path.Combine(dir, "atg-panel-launch.log");
    try { if (File.Exists(log) && new FileInfo(log).Length > 200000) File.Delete(log); } catch { }
    // Single instance: a second launch (or a double click) never starts anything; it only brings the open window forward.
    bool first; mtx = new Mutex(true, "Local\\ATG-Panel-Launcher", out first);
    if (!first) { Note("another launcher is running; exiting"); FocusPanelWindow(); return; }
    if (ServerUp() && FocusPanelWindow()) { Note("panel running and window open; brought to front"); return; }
    string node = Path.Combine(d, "node.exe"), js = Path.Combine(d, "bin", "atg-panel.js");
    Note("start; dir=" + d);
    if (!File.Exists(node)) { Fail("node.exe bulunamadi. Klasor eksik veya bozuk, yeniden kurun.", "node.exe was not found. The folder is incomplete, please reinstall.", node); return; }
    if (!File.Exists(js)) { Fail("bin\\atg-panel.js bulunamadi. Klasor eksik veya bozuk, yeniden kurun.", "bin\\atg-panel.js was not found. The folder is incomplete, please reinstall.", js); return; }
    // one output file per launch: a running node keeps its own file open, so a second launch must not share it
    try { foreach (var o in Directory.GetFiles(dir, "atg-panel-node-*.log")) if (File.GetLastWriteTime(o) < DateTime.Now.AddDays(-2)) File.Delete(o); } catch { }
    nlog = Path.Combine(dir, "atg-panel-node-" + DateTime.Now.ToString("yyyyMMdd-HHmmss") + ".log");
    Note("node output: " + nlog);
    // cmd does the redirect so node can keep writing after this launcher has exited.
    var p = new ProcessStartInfo("cmd.exe", "/d /s /c \"\"" + node + "\" \"" + js + "\" --exit-on-close >> \"" + nlog + "\" 2>&1\"");
    p.WorkingDirectory = d; p.UseShellExecute = false; p.CreateNoWindow = true;
    Process c;
    try { c = Process.Start(p); } catch (Exception e) { Fail("ATG Panel baslatilamadi.", "ATG Panel could not be started.", e.Message); return; }
    for (int i = 0; i < 40; i++) {   // watch up to 10 s
      if (c.WaitForExit(250)) {
        if (c.ExitCode != 0) Fail("ATG Panel beklenmedik sekilde kapandi (kod " + c.ExitCode + ").", "ATG Panel stopped unexpectedly (code " + c.ExitCode + ").", Tail(6));
        else Note("node exited normally within 10 s (code 0)");
        return;
      }
      string t = ReadNode();
      if (t.IndexOf("Window: ", StringComparison.Ordinal) >= 0) { Note("window requested; ok"); return; }
      if (t.IndexOf("opening your default browser", StringComparison.Ordinal) >= 0) { Note("no app window; default browser used"); return; }
    }
    Fail("ATG Panel 10 saniye icinde pencere acamadi. Arka planda calisiyor olabilir; Gorev Yoneticisi'nde node.exe'yi kapatip tekrar deneyin.", "ATG Panel did not open a window within 10 seconds. It may be running in the background; end node.exe in Task Manager and try again.", Tail(6));
  }
}
