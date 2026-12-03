# Windows notification for ATG Panel alerts. Title and text come base64-encoded so no quoting tricks are possible.
param([string]$t, [string]$b)
$title = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($t)); $body = [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($b))
[Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType = WindowsRuntime] | Out-Null
$x = [Windows.UI.Notifications.ToastNotificationManager]::GetTemplateContent([Windows.UI.Notifications.ToastTemplateType]::ToastText02)
$n = $x.GetElementsByTagName('text'); $n.Item(0).AppendChild($x.CreateTextNode($title)) | Out-Null; $n.Item(1).AppendChild($x.CreateTextNode($body)) | Out-Null
$app = '{1AC14E77-02E7-4E5D-B744-2EB1AE5198B7}\WindowsPowerShell\v1.0\powershell.exe'
[Windows.UI.Notifications.ToastNotificationManager]::CreateToastNotifier($app).Show([Windows.UI.Notifications.ToastNotification]::new($x))
