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

                    return true;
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
