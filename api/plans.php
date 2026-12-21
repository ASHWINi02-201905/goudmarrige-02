<?php
/* Public: current prices, so the pages always match config/plans.php. */
define('GM_API', 1);
require __DIR__ . '/_bootstrap.php';
$o = [];
foreach (plans() as $k => $p) { $o[$k] = ['name' => $p['name'], 'yearly' => (int) $p['yearly']]; }
header('Cache-Control: no-cache');
out(['plans' => $o]);
