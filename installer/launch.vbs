' ATG Panel launcher: starts the bundled node.exe with no console window. Extra arguments are passed through.
Set sh = CreateObject("WScript.Shell")
Set fso = CreateObject("Scripting.FileSystemObject")
d = fso.GetParentFolderName(WScript.ScriptFullName)
a = ""
For Each x In WScript.Arguments
  a = a & " " & x
Next
sh.CurrentDirectory = d
sh.Run """" & d & "\node.exe"" """ & d & "\bin\atg-panel.js""" & a, 0, False
