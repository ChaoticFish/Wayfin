<?php

/**
 * @package     Wayfin
 * @copyright   (C) 2026 Chaotic Fish Design
 * @license     GNU General Public License version 2 or later
 *
 * Wayfin builds the menu in the browser; this layout only outputs the
 * empty wrapper plus its settings. Override it at
 * templates/YOUR_TEMPLATE/html/mod_wayfin/default.php if needed.
 *
 * @var \Joomla\CMS\Application\SiteApplication $app
 * @var string $wayfinId
 * @var array  $wayfinConfig
 * @var string $wayfinClasses
 * @var string $wayfinStyle
 */

\defined('_JEXEC') or die;

$wa = $app->getDocument()->getWebAssetManager();
$wa->getRegistry()->addExtensionRegistryFile('mod_wayfin');
$wa->useStyle('mod_wayfin.wayfin')->useScript('mod_wayfin.wayfin');

$json = json_encode($wayfinConfig, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
?>
<div id="<?php echo $wayfinId; ?>" class="<?php echo htmlspecialchars($wayfinClasses, ENT_QUOTES, 'UTF-8'); ?>" style="<?php echo htmlspecialchars($wayfinStyle, ENT_QUOTES, 'UTF-8'); ?>" data-wayfin="<?php echo htmlspecialchars($json, ENT_QUOTES, 'UTF-8'); ?>"></div>
