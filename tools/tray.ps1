# ATG Panel tray icon: shows GPU temperature next to the clock. Reads "gpu cpu" lines on stdin, redraws the icon.
# This file stays plain ASCII: Windows PowerShell 5.1 reads a .ps1 without a BOM in the ANSI code page, so the degree sign is [char]0x00B0.
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
# Bitmap.GetHicon() makes a new GDI icon handle that Icon.Dispose() does not free; without DestroyIcon one handle leaked
# every redraw (every 2 s) until the 10,000 GDI handle limit of the process was reached after a few hours.
Add-Type -Namespace ATGPanel -Name Native -MemberDefinition '[System.Runtime.InteropServices.DllImport("user32.dll")] public static extern bool DestroyIcon(System.IntPtr h);'
$ni = New-Object System.Windows.Forms.NotifyIcon
$ni.Visible = $true; $ni.Text = 'ATG Panel'
$font = New-Object System.Drawing.Font('Segoe UI', 9, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
$deg = [char]0x00B0
$last = ''
function Draw($txt, $hot) {
  $col = if ($hot -ge 90) { [System.Drawing.Color]::FromArgb(255,90,100) } elseif ($hot -ge 85) { [System.Drawing.Color]::FromArgb(255,184,77) } else { [System.Drawing.Color]::FromArgb(120,220,255) }
  $key = "$txt|$($col.ToArgb())"; if ($key -eq $script:last) { return }; $script:last = $key   # same picture: nothing to redraw
  $bmp = New-Object System.Drawing.Bitmap 16, 16; $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit; $g.Clear([System.Drawing.Color]::Transparent)
  $br = New-Object System.Drawing.SolidBrush $col; $sf = New-Object System.Drawing.StringFormat; $sf.Alignment = 'Center'; $sf.LineAlignment = 'Center'
  $g.DrawString($txt, $font, $br, (New-Object System.Drawing.RectangleF 0, 0, 16, 16), $sf); $g.Dispose(); $br.Dispose(); $sf.Dispose()
  $h = $bmp.GetHicon(); $bmp.Dispose()
  $old = $ni.Icon; $ni.Icon = [System.Drawing.Icon]::FromHandle($h)
  if ($old) { $oh = $old.Handle; $old.Dispose(); [void][ATGPanel.Native]::DestroyIcon($oh) }
}
Draw '--' 0
while ($null -ne ($line = [Console]::In.ReadLine())) {
  $p = $line.Split(' '); $g = [int]$p[0]; $c = [int]$p[1]
  if ($g -gt 0) { Draw ([string]$g) $g; $ni.Text = "ATG Panel  GPU $g $($deg)C  CPU $c $($deg)C" }
  [System.Windows.Forms.Application]::DoEvents()
}
$ni.Visible = $false; $old = $ni.Icon; $ni.Dispose(); if ($old) { $oh = $old.Handle; $old.Dispose(); [void][ATGPanel.Native]::DestroyIcon($oh) }
