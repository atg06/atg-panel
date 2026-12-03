# ATG Panel tray icon: shows GPU temperature next to the clock. Reads "gpu cpu" lines on stdin, redraws the icon.
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
$ni = New-Object System.Windows.Forms.NotifyIcon
$ni.Visible = $true; $ni.Text = 'ATG Panel'
$font = New-Object System.Drawing.Font('Segoe UI', 9, [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
function Draw($txt, $hot) {
  $bmp = New-Object System.Drawing.Bitmap 16, 16; $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.TextRenderingHint = [System.Drawing.Text.TextRenderingHint]::AntiAliasGridFit; $g.Clear([System.Drawing.Color]::Transparent)
  $col = if ($hot -ge 90) { [System.Drawing.Color]::FromArgb(255,90,100) } elseif ($hot -ge 85) { [System.Drawing.Color]::FromArgb(255,184,77) } else { [System.Drawing.Color]::FromArgb(120,220,255) }
  $br = New-Object System.Drawing.SolidBrush $col; $sf = New-Object System.Drawing.StringFormat; $sf.Alignment = 'Center'; $sf.LineAlignment = 'Center'
  $g.DrawString($txt, $font, $br, (New-Object System.Drawing.RectangleF 0, 0, 16, 16), $sf); $g.Dispose()
  $old = $ni.Icon; $ni.Icon = [System.Drawing.Icon]::FromHandle($bmp.GetHicon()); if ($old) { $old.Dispose() }
}
Draw '--' 0
while ($null -ne ($line = [Console]::In.ReadLine())) {
  $p = $line.Split(' '); $g = [int]$p[0]; $c = [int]$p[1]
  if ($g -gt 0) { Draw ([string]$g) $g; $ni.Text = "ATG Panel  GPU $g °C  CPU $c °C" }
  [System.Windows.Forms.Application]::DoEvents()
}
$ni.Visible = $false; $ni.Dispose()
