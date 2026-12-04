<?php

/**
 * @package     Wayfin
 * @subpackage  plg_editors-xtd_wayfin
 * @copyright   (C) 2026 Chaotic Fish Design
 * @license     GNU General Public License version 2 or later
 */

namespace ChaoticFishDesign\Plugin\EditorsXtd\Wayfin\Extension;

use Joomla\CMS\Editor\Button\Button;
use Joomla\CMS\Event\Editor\EditorButtonsSetupEvent;
use Joomla\CMS\Language\Text;
use Joomla\CMS\Plugin\CMSPlugin;
use Joomla\Event\SubscriberInterface;

\defined('_JEXEC') or die;

/**
 * Editor button that sets Wayfin's data attributes, previews the page menu,
 * checks headings and can give headings permanent IDs.
 */
final class Wayfin extends CMSPlugin implements SubscriberInterface
{
    /** Strings the button's script reads with Joomla.Text._() */
    private const JS_STRINGS = [
        'TITLE', 'CLOSE', 'INTRO', 'VIEW_ELEMENT', 'VIEW_PAGE', 'SEC_PLACE', 'SEC_GROUP', 'SEC_MENU', 'SEC_CHECK',
        'ELEMENT', 'MODE', 'MODE_AUTO', 'MODE_SKIP', 'MODE_HEED', 'MODE_HEEDSKIP', 'HINT_HEADING', 'HINT_BLOCK',
        'MENU_TEXT', 'MENU_TEXT_HINT', 'HEED_NEEDS_TEXT', 'LEVEL', 'LEVEL_N', 'GROUP_LABEL', 'GROUP_HINT',
        'CODE_TARGET', 'CODE_WRAP', 'CODE_NONE', 'PREVIEW', 'RESET', 'CANCEL', 'APPLY', 'PAGE_HINT', 'PAGE_EMPTY',
        'SKIP', 'SKIP_ITEM', 'RENAME_ITEM', 'INHERITED', 'GROUP_ROW', 'GROUP_ROW_IN', 'NO_ISSUES', 'ISSUE_EMPTY', 'ISSUE_DUPE',
        'ISSUE_JUMP', 'ISSUE_H1', 'FIX_IDS', 'FIX_IDS_HINT', 'FIX_IDS_NONE', 'CODE_MISMATCH', 'BADGE_GROUP',
        'BADGE_ADDED', 'KEY_GROUP', 'KEY_ADDED', 'KEY_LEVEL', 'KIND_HEADING', 'KIND_SEP', 'KIND_ADDED',
    ];

    /** A small fish, drawn in currentColor. */
    private const ICON = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false">'
        . '<path fill="currentColor" d="M3 6.5 6.6 12 3 17.5c2.2-.3 4-1.3 5.4-2.7C10 16.9 12.6 18 15.3 18 19 18 22 15.3 22 12s-3-6-6.7-6C12.6 6 10 7.1 8.4 9.2 7 7.8 5.2 6.8 3 6.5Zm13.6 4a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z"/>'
        . '</svg>';

    public static function getSubscribedEvents(): array
    {
        return ['onEditorButtonsSetup' => 'onEditorButtonsSetup'];
    }

    public function onEditorButtonsSetup(EditorButtonsSetupEvent $event): void
    {
        if (\in_array($this->_name, $event->getDisabledButtons(), true)) {
            return;
        }

        $this->loadLanguage();

        $wa = $this->getApplication()->getDocument()->getWebAssetManager();

        if (!$wa->assetExists('script', 'editor-button.' . $this->_name)) {
            $wa->registerScript(
                'editor-button.' . $this->_name,
                'plg_editors-xtd_wayfin/wayfin-button.min.js',
                ['version' => '1.4.3'],
                ['type' => 'module'],
                ['editors', 'joomla.dialog']
            );
        }

        foreach (self::JS_STRINGS as $key) {
            Text::script('PLG_EDITORS_XTD_WAYFIN_JS_' . $key);
        }

        $event->getButtonsRegistry()->add(new Button(
            $this->_name,
            [
                'action'  => 'wayfin-attributes',
                'text'    => Text::_('PLG_EDITORS_XTD_WAYFIN_BUTTON'),
                'icon'    => 'list',
                'iconSVG' => self::ICON,
                'name'    => $this->_type . '_' . $this->_name,
            ]
        ));
    }
}
