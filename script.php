<?php

/**
 * @package     Wayfin
 * @copyright   (C) 2026 Chaotic Fish Design
 * @license     GNU General Public License version 2 or later
 */

\defined('_JEXEC') or die;

use Joomla\CMS\Application\AdministratorApplication;
use Joomla\CMS\Factory;
use Joomla\CMS\Installer\InstallerAdapter;
use Joomla\CMS\Installer\InstallerScriptInterface;
use Joomla\CMS\Language\Text;
use Joomla\CMS\Version;
use Joomla\Database\DatabaseInterface;
use Joomla\Database\ParameterType;
use Joomla\DI\Container;
use Joomla\DI\ServiceProviderInterface;

return new class () implements ServiceProviderInterface {
    public function register(Container $container): void
    {
        $container->set(
            InstallerScriptInterface::class,
            new class ($container->get(AdministratorApplication::class), $container->get(DatabaseInterface::class)) implements InstallerScriptInterface {
                private const MIN_PHP = '8.2.0';
                private const MIN_JOOMLA = '5.0.0';

                /**
                 * SHA-256 of every file in the install zip except this one, filled in by build.py
                 * (text files hashed with CRLF turned into LF). Empty in the source, which skips the check.
                 */
                private $expected = array(/*EXPECTED*/);

                public function __construct(private AdministratorApplication $app, private DatabaseInterface $db)
                {
                }

                public function install(InstallerAdapter $adapter): bool
                {
                    return true;
                }

                public function update(InstallerAdapter $adapter): bool
                {
                    return true;
                }

                public function uninstall(InstallerAdapter $adapter): bool
                {
                    return true;
                }

                public function preflight(string $type, InstallerAdapter $adapter): bool
                {
                    if ($type === 'uninstall') {
                        return true;
                    }

                    // The package's own language file, from the zip (install) or the site (update).
                    $this->app->getLanguage()->load('pkg_wayfin.sys', __DIR__)
                        || $this->app->getLanguage()->load('pkg_wayfin.sys', JPATH_ADMINISTRATOR);

                    if (version_compare(PHP_VERSION, self::MIN_PHP, '<')) {
                        $this->app->enqueueMessage(Text::sprintf('PKG_WAYFIN_NEEDS_PHP', '8.2', PHP_VERSION), 'error');

                        return false;
                    }

                    if (version_compare(JVERSION, self::MIN_JOOMLA, '<')) {
                        $this->app->enqueueMessage(Text::sprintf('PKG_WAYFIN_NEEDS_JOOMLA', (new Version())->getShortVersion()), 'error');

                        return false;
                    }

                    $bad = $this->checkFiles($adapter);

                    if ($bad) {
                        $this->app->enqueueMessage(Text::sprintf('PKG_WAYFIN_FILES_BAD', implode(', ', $bad)), 'error');

                        return false;
                    }

                    return true;
                }

                /**
                 * Compares the unpacked install zip with the list build.py wrote.
                 *
                 * @return  string[]  Missing or changed files, e.g. "packages/mod_wayfin.zip (changed)"
                 */
                private function checkFiles(InstallerAdapter $adapter): array
                {
                    if (!$this->expected) {
                        return [];
                    }

                    $root = (string) $adapter->getParent()->getPath('source');

                    if ($root === '' || !is_dir($root)) {
                        $root = __DIR__;
                    }

                    $bad = [];

                    foreach ($this->expected as $file => $hash) {
                        $path = $root . '/' . $file;

                        if (!is_file($path)) {
                            $bad[] = Text::sprintf('PKG_WAYFIN_FILE_MISSING', $file);
                            continue;
                        }

                        $data = (string) file_get_contents($path);

                        if (!str_ends_with($file, '.zip')) {
                            $data = str_replace("\r\n", "\n", $data);
                        }

                        if (!hash_equals($hash, hash('sha256', $data))) {
                            $bad[] = Text::sprintf('PKG_WAYFIN_FILE_CHANGED', $file);
                        }
                    }

                    return $bad;
                }

                public function postflight(string $type, InstallerAdapter $adapter): bool
                {
                    if ($type === 'install' || $type === 'discover_install') {
                        // First install only: switch the editor button on. Updates leave your choice alone.
                        $element = 'wayfin';
                        $query   = method_exists($this->db, 'createQuery') ? $this->db->createQuery() : $this->db->getQuery(true);
                        $query
                            ->update($this->db->quoteName('#__extensions'))
                            ->set($this->db->quoteName('enabled') . ' = 1')
                            ->where($this->db->quoteName('type') . ' = ' . $this->db->quote('plugin'))
                            ->where($this->db->quoteName('folder') . ' = ' . $this->db->quote('editors-xtd'))
                            ->where($this->db->quoteName('element') . ' = :element')
                            ->bind(':element', $element, ParameterType::STRING);
                        $this->db->setQuery($query)->execute();

                        $this->app->enqueueMessage(Text::_('PKG_WAYFIN_INSTALLED'), 'message');
                    } elseif ($type === 'update') {
                        $this->app->enqueueMessage(Text::sprintf('PKG_WAYFIN_UPDATED', (string) $adapter->getManifest()->version), 'message');
                    }

                    return true;
                }
            }
        );
    }
};
