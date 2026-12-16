#!/bin/sh
set -eu
: "${MOODLE_ADMIN_PASSWORD:?Configure admin password in Railway}"
: "${MOODLE_WWWROOT:?Configure HTTPS origin}"
mkdir -p /var/moodledata
chown www-data:www-data /var/moodledata
chmod 0770 /var/moodledata
# Never reinstall over partial or existing data. Wait for the private database.
i=0
until php -r '$p=pg_connect("host=".getenv("MOODLE_DB_HOST")." dbname=".getenv("MOODLE_DB_NAME")." user=".getenv("MOODLE_DB_USER")." password=".getenv("MOODLE_DB_PASSWORD"));exit($p?0:1);' >/dev/null 2>&1; do
 i=$((i+1)); [ "$i" -lt 60 ] || exit 1; sleep 3
done
if [ ! -f /var/moodledata/.educore-installed ]; then
 su -s /bin/sh www-data -c 'php /opt/moodle/admin/cli/install_database.php --agree-license --fullname="EduCore Learning" --shortname=EduCore --adminuser=admin --adminpass="$MOODLE_ADMIN_PASSWORD" --adminemail="${MOODLE_ADMIN_EMAIL:-admin@example.invalid}"'
 touch /var/moodledata/.educore-installed
fi
# Check the actual Moodle bootstrap, not just Apache's process.
printf '%s\n' '<?php require "/opt/moodle/config.php"; header("Content-Type: text/plain"); echo "Moodle ready";' > /opt/moodle/public/health.php
(while true; do su -s /bin/sh www-data -c 'php /opt/moodle/admin/cli/cron.php' || echo 'Moodle cron failed' >&2; sleep 60; done) &
exec apache2-foreground
