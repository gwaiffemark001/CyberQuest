rule CyberQuest_Synthetic_Training_Marker
{
    meta:
        description = "Harmless CyberQuest marker for learning YARA triage"
        author = "CyberQuest"
        confidence = "training-only"
    strings:
        $marker = "CQ-TRAINING-INDICATOR-POWERSHELL-DOWNLOAD" ascii
    condition:
        filesize < 4096 and $marker
}
