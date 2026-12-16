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
