# Create Desktop Shortcut for Colony Complaints Electron App

$DesktopPath = [Environment]::GetFolderPath("Desktop")
$ShortcutPath = Join-Path $DesktopPath "Colony Complaints.lnk"
$TargetPath = "C:\Windows\System32\cmd.exe"
$WorkingDirectory = "$PWD"
$IconLocation = Join-Path $WorkingDirectory "icon.ico"

# Arguments to run npm electron in the project directory
$Arguments = "/c cd /d `"$WorkingDirectory`" && npm run electron"

# Create shortcut
$WScriptShell = New-Object -ComObject WScript.Shell
$Shortcut = $WScriptShell.CreateShortcut($ShortcutPath)
$Shortcut.TargetPath = $TargetPath
$Shortcut.Arguments = $Arguments
$Shortcut.WorkingDirectory = $WorkingDirectory
$Shortcut.IconLocation = $IconLocation
$Shortcut.Description = "Colony Complaints Management System"
$Shortcut.WindowStyle = 7  # Minimized
$Shortcut.Save()

Write-Host "Desktop shortcut created successfully at: $ShortcutPath"
