rule CyberQuest_Benign_Training_Marker
{
    meta:
        description = "Matches the harmless CyberQuest SOC lesson marker"
        author = "CyberQuest"
        category = "training"
    strings:
        $marker = "CYBERQUEST-BENIGN-TRAINING-MARKER" ascii
    condition:
        $marker
}
