; ATG Panel installer (Inno Setup 6). Built by installer\build.ps1 or the GitHub "release" workflow.
; Installs for the current user only (no administrator needed), brings its own Node.js, adds Start menu / desktop shortcuts and an uninstaller.
#ifndef AppVer
  #define AppVer "0.1.1"
#endif
[Setup]
AppId={{6E0B7E64-3C1D-4D0B-9C7A-A7C4E2B1F0D9}
AppName=ATG Panel
AppVersion={#AppVer}
AppVerName=ATG Panel {#AppVer}
AppPublisher=ATG
DefaultDirName={localappdata}\Programs\ATG Panel
DefaultGroupName=ATG Panel
DisableProgramGroupPage=yes
DisableDirPage=auto
PrivilegesRequired=lowest
OutputDir=..\dist
OutputBaseFilename=ATG-Panel-Setup-{#AppVer}
SetupIconFile=..\assets\atg-panel.ico
UninstallDisplayIcon={app}\assets\atg-panel.ico
UninstallDisplayName=ATG Panel
WizardStyle=modern
Compression=lzma2/max
SolidCompression=yes
CloseApplications=force
RestartApplications=no
ArchitecturesAllowed=x64compatible
ArchitecturesInstallIn64BitMode=x64compatible
MinVersion=10.0

[Languages]
Name: "tr"; MessagesFile: "compiler:Languages\Turkish.isl"
Name: "en"; MessagesFile: "compiler:Default.isl"

[CustomMessages]
tr.Autostart=Windows açılınca ATG Panel'i başlat
en.Autostart=Start ATG Panel when Windows starts
tr.FpsPerm=FPS ölçümüne izin ver (bir kere yönetici onayı ister)
en.FpsPerm=Allow FPS measuring (asks for administrator approval once)
tr.FpsPermRun=FPS izni veriliyor...
en.FpsPermRun=Allowing FPS measuring...
tr.LaunchNow=ATG Panel'i şimdi aç
en.LaunchNow=Open ATG Panel now

[Tasks]
Name: "desktopicon"; Description: "{cm:CreateDesktopIcon}"; GroupDescription: "{cm:AdditionalIcons}"
Name: "autostart"; Description: "{cm:Autostart}"; GroupDescription: "{cm:AdditionalIcons}"; Flags: unchecked
Name: "fpsperm"; Description: "{cm:FpsPerm}"; GroupDescription: "{cm:AdditionalIcons}"

[Files]
Source: "..\dist\app\*"; DestDir: "{app}"; Flags: recursesubdirs createallsubdirs ignoreversion

[Icons]
Name: "{autoprograms}\ATG Panel"; Filename: "{sys}\wscript.exe"; Parameters: """{app}\launch.vbs"" --edit --exit-on-close"; WorkingDir: "{app}"; IconFilename: "{app}\assets\atg-panel.ico"
Name: "{autodesktop}\ATG Panel"; Filename: "{sys}\wscript.exe"; Parameters: """{app}\launch.vbs"" --edit --exit-on-close"; WorkingDir: "{app}"; IconFilename: "{app}\assets\atg-panel.ico"; Tasks: desktopicon
Name: "{userstartup}\ATG Panel"; Filename: "{sys}\wscript.exe"; Parameters: """{app}\launch.vbs"""; WorkingDir: "{app}"; IconFilename: "{app}\assets\atg-panel.ico"; Tasks: autostart

[Run]
; FPS without administrator rights: add this user to "Performance Log Users" (SID S-1-5-32-559). One UAC prompt; counts after the next sign-in.
Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -WindowStyle Hidden -Command ""Add-LocalGroupMember -SID 'S-1-5-32-559' -Member '{username}' -ErrorAction SilentlyContinue"""; Verb: "runas"; Flags: shellexec runhidden waituntilterminated skipifsilent; Tasks: fpsperm; StatusMsg: "{cm:FpsPermRun}"
Filename: "{sys}\wscript.exe"; Parameters: """{app}\launch.vbs"" --edit --exit-on-close"; WorkingDir: "{app}"; Description: "{cm:LaunchNow}"; Flags: postinstall nowait skipifsilent
Filename: "{sys}\wscript.exe"; Parameters: """{app}\launch.vbs"" --edit --exit-on-close"; WorkingDir: "{app}"; Flags: nowait; Check: WizardSilent

[UninstallRun]
Filename: "{sys}\WindowsPowerShell\v1.0\powershell.exe"; Parameters: "-NoProfile -ExecutionPolicy Bypass -File ""{app}\tools\stop-panel.ps1"""; Flags: runhidden; RunOnceId: "StopPanel"

[UninstallDelete]
Type: filesandordirs; Name: "{app}\ui"
Type: filesandordirs; Name: "{app}\src"
