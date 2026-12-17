' ATG Panel launcher: starts the bundled node.exe with no console window. Extra arguments are passed through.
' WScript.Arguments has already lost its quotes, so an argument with a space (a path such as C:\Tools\Present Mon\PresentMon.exe) is quoted again.
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
d = fso.GetParentFolderName(WScript.ScriptFullName)
a = ""
For Each x In WScript.Arguments
  y = x
  If Len(y) = 0 Or InStr(y, " ") > 0 Or InStr(y, vbTab) > 0 Then y = """" & y & """"
  a = a & " " & y
Next
sh.CurrentDirectory = d
sh.Run """" & d & "\node.exe"" """ & d & "\bin\atg-panel.js""" & a, 0, False
