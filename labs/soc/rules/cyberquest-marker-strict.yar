rule CyberQuest_Strict_Training_Marker
{
    meta:
        description = "Matches a known benign CyberQuest training file with two required strings"
        author = "CyberQuest"
        category = "training"
        confidence = "training-only"

    strings:
        $prefix = "CyberQuest harmless SOC exercise marker:" ascii
        $marker = "CYBERQUEST-BENIGN-TRAINING-MARKER" ascii

    condition:
        filesize < 4096 and $prefix and $marker
}
