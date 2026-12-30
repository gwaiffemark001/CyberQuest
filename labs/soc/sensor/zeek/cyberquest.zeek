@load policy/tuning/json-logs

# CyberQuest training marker visibility: logs are JSON Lines for Wazuh ingestion.
redef LogAscii::use_json = T;
