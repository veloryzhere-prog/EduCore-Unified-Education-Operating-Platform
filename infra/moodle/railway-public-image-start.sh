#!/usr/bin/env bash
set -euo pipefail
umask 027
echo 'EduCore: preparing native Moodle 5.3.2'
test -n "$MOODLE_ADMIN_PASSWORD"
test -n "$MOODLE_WWWROOT"
case "$MOODLE_ADMIN_PASSWORD" in *'secret('* ) echo 'Configure a strong Moodle admin password in Railway'; exit 1;; esac
if [ ! -f /opt/moodle/public/version.php ]; then
 git clone --depth 1 --branch v5.3.2 --single-branch https://github.com/moodle/moodle.git /opt/moodle
fi
cd /opt/moodle
grep -q 'MATURITY_STABLE' public/version.php
grep -q '5.3.2' public/version.php
COMPOSER_ALLOW_SUPERUSER=1 composer install --no-dev --prefer-dist --no-interaction --no-progress --no-scripts
composer check-platform-reqs --no-dev
rm -rf /opt/moodle/.git
mkdir -p /var/moodledata
chown www-data:www-data /var/moodledata
chmod 0770 /var/moodledata
cat > /opt/moodle/config.php <<'EDUCORE_PHP'
<?php
// Environment-driven Moodle configuration. This file contains no credentials.
unset($CFG);
global $CFG;
$CFG = new stdClass();
function educore_required_env(string $name): string {
    $value = getenv($name);
    if ($value === false || $value === '') {
        throw new RuntimeException('Missing required Moodle configuration: ' . $name);
    }
    return $value;
}
$CFG->dbtype = 'pgsql';
$CFG->dblibrary = 'native';
$CFG->dbhost = educore_required_env('MOODLE_DB_HOST');
$CFG->dbname = educore_required_env('MOODLE_DB_NAME');
$CFG->dbuser = educore_required_env('MOODLE_DB_USER');
$CFG->dbpass = educore_required_env('MOODLE_DB_PASSWORD');
$CFG->prefix = 'mdl_';
$CFG->dboptions = ['dbpersist' => false, 'dbport' => '5432', 'dbsocket' => ''];
$CFG->wwwroot = rtrim(educore_required_env('MOODLE_WWWROOT'), '/');
$CFG->dataroot = '/var/moodledata';
$CFG->directorypermissions = 02770;
$CFG->admin = 'admin';
$CFG->sslproxy = str_starts_with($CFG->wwwroot, 'https://');
$CFG->debug = 0;
$CFG->debugdisplay = false;
require_once(__DIR__ . '/lib/setup.php');

EDUCORE_PHP
cat > /usr/local/etc/php/conf.d/educore-moodle.ini <<'EDUCORE_INI'
max_input_vars=10000
memory_limit=384M
upload_max_filesize=64M
post_max_size=72M
display_errors=Off
log_errors=On
expose_php=Off
opcache.enable=1
opcache.memory_consumption=96
EDUCORE_INI
cat > /etc/apache2/sites-available/educore.conf <<'EDUCORE_APACHE'
<VirtualHost *:80>
  Alias /health /opt/moodle/public/health.php
  DocumentRoot /opt/moodle/public
  <Directory /opt/moodle/public>
    Options -Indexes +FollowSymLinks
    AllowOverride None
    Require all granted
    FallbackResource /r.php
  </Directory>
  <Directory /opt/moodle>
    Require all denied
  </Directory>
  <Directory /opt/moodle/public>
    Require all granted
  </Directory>
  <FilesMatch "^\.">
    Require all denied
  </FilesMatch>
  Header always set X-Content-Type-Options "nosniff"
  ErrorLog /proc/self/fd/2
  CustomLog /proc/self/fd/1 combined
</VirtualHost>

EDUCORE_APACHE
for site in /etc/apache2/sites-enabled/*.conf; do [ ! -e "$site" ] || a2dissite "$(basename "$site")"; done
a2enmod rewrite headers
a2ensite educore
if [ -f /etc/apache2/mods-available/mpm_prefork.conf ]; then
 cat > /etc/apache2/mods-available/mpm_prefork.conf <<'EDUCORE_MPM'
<IfModule mpm_prefork_module>
StartServers 1
MinSpareServers 1
MaxSpareServers 2
MaxRequestWorkers 3
MaxConnectionsPerChild 250
</IfModule>
EDUCORE_MPM
fi
chmod -R a+rX /opt/moodle
chmod 0644 /opt/moodle/config.php
for i in $(seq 1 60); do
 if php -r '$p=@pg_connect("host=".getenv("MOODLE_DB_HOST")." dbname=".getenv("MOODLE_DB_NAME")." user=".getenv("MOODLE_DB_USER")." password=".getenv("MOODLE_DB_PASSWORD"));exit($p?0:1);' >/dev/null 2>&1; then break; fi
 [ "$i" -lt 60 ] || { echo 'Database not reachable'; exit 1; }
 sleep 3
done
if [ ! -f /var/moodledata/.educore-installed ]; then
 su -s /bin/sh www-data -c 'php /opt/moodle/admin/cli/install_database.php --agree-license --fullname="EduCore Learning" --shortname=EduCore --adminuser=admin --adminpass="$MOODLE_ADMIN_PASSWORD" --adminemail="admin@example.invalid"'
 touch /var/moodledata/.educore-installed
 echo 'Native Moodle database installation completed'
fi
cat > /opt/moodle/public/health.php <<'EDUCORE_HEALTH'
<?php
header('Content-Type: text/plain');
header('Cache-Control: no-store');
$db = @pg_connect("host=".getenv("MOODLE_DB_HOST")." dbname=".getenv("MOODLE_DB_NAME")." user=".getenv("MOODLE_DB_USER")." password=".getenv("MOODLE_DB_PASSWORD"));
if (!$db || !($r = @pg_query($db,"SELECT value FROM mdl_config WHERE name='version'")) || pg_num_rows($r) !== 1) {http_response_code(503);exit('Not ready');}
echo 'Moodle ready';
EDUCORE_HEALTH
chmod 0644 /opt/moodle/public/health.php
apache2ctl configtest
(while true; do su -s /bin/sh www-data -c 'php /opt/moodle/admin/cli/cron.php' || echo 'Moodle cron failed' >&2; sleep 60; done) &
echo 'Starting Moodle Apache server'
exec apache2-foreground
