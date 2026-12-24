# YARA training rule

The adjacent `training-marker.yar` rule matches only the harmless marker string in `../host/training-artifact.txt`. It teaches rule structure, metadata, false-positive review and evidence references. It is not a malware signature and must not be used to make production malware verdicts.

From the analyst workstation:

~~~bash
yara /lab/evidence/IR-2026-014/rules/training-marker.yar \
  /lab/evidence/IR-2026-014/host/training-artifact.txt
~~~

Expected rule name: `CyberQuest_Synthetic_Training_Marker`.

A YARA match means the defined pattern was present. It does not prove malicious behavior, family attribution, execution or compromise. Preserve the scanned file, rule version and command in the case notes.
