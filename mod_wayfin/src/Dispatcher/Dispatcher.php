<?php

/**
 * @package     Wayfin
 * @copyright   (C) 2026 Chaotic Fish Design
 * @license     GNU General Public License version 2 or later
 */

namespace ChaoticFishDesign\Module\Wayfin\Site\Dispatcher;

\defined('_JEXEC') or die;

use Joomla\CMS\Dispatcher\AbstractModuleDispatcher;
use Joomla\CMS\HTML\HTMLHelper;
use Joomla\CMS\Language\Text;
use Joomla\CMS\Uri\Uri;

class Dispatcher extends AbstractModuleDispatcher
{
    protected function getLayoutData(): array
    {
        $data   = parent::getLayoutData();
        $params = $data['params'];

        $pick = static function (string $value, array $allowed, string $default): string {
            return \in_array($value, $allowed, true) ? $value : $default;
        };

        // Wording: the chosen style's text, unless the box has its own. A line that drops
        // a %s Wayfin needs (a key, a number, a section name) falls back to the style's text.
        $plain = (string) $params->get('wording', 'playful') === 'plain';
        $text  = static function (string $value, string $key, int $need = 0) use ($plain): string {
            $default = Text::_($key);

            if ($plain) {
                $plainKey = str_replace('MOD_WAYFIN_', 'MOD_WAYFIN_PLAIN_', $key);
                $default  = Text::_($plainKey) !== $plainKey ? Text::_($plainKey) : $default;
            }

            $value = trim($value);

            return $value !== '' && substr_count($value, '%s') >= $need ? $value : $default;
        };

        $int = static function ($value, int $min, int $max, int $default): int {
            return is_numeric($value) ? max($min, min($max, (int) $value)) : $default;
        };

        $side   = $pick((string) $params->get('side', 'right'), ['left', 'right'], 'right');
        $mode   = $pick((string) $params->get('mode', 'sticky'), ['sticky', 'fixed'], 'sticky');
        $theme  = $pick((string) $params->get('theme', 'cream'), ['cream', 'ink', 'bare'], 'cream');
        $anim   = $pick((string) $params->get('anim', 'right'), ['left', 'right', 'top', 'bottom', 'none'], 'right');
        $mobile = $pick((string) $params->get('mobile', 'topbar'), ['topbar', 'hide'], 'topbar');

        $stickyTop = $int($params->get('sticky_top', 96), 0, 600, 96);
        $progress  = (bool) $params->get('progress', 1);
        $rail      = $pick((string) $params->get('rail', 'full'), ['full', 'lateral'], 'full');
        $species   = $pick((string) $params->get('species', 'fish'), ['fish', 'clownfish', 'puffer', 'shark', 'goat', 'horse', 'custom'], 'fish');
        $image     = '';

        if ($species === 'custom') {
            $raw = trim((string) $params->get('species_image', ''));

            if ($raw !== '') {
                $url = HTMLHelper::_('cleanImageURL', $raw)->url;

                if (preg_match('#^https?://#i', $url)) {
                    $image = $url;
                } elseif ($url !== '' && !preg_match('#^[a-z][a-z0-9+.-]*:#i', $url)) {
                    $image = rtrim(Uri::root(true), '/') . '/' . ltrim($url, '/');
                }
            }

            if ($image === '') {
                $species = 'fish';
            }
        }

        $config = [
            'scope'          => trim((string) $params->get('scope', '.com-content-article__body, main, body')),
            'levels'         => $pick((string) $params->get('levels', 'h1,h2,h3'), ['h1,h2,h3', 'h1,h2', 'h2,h3', 'h2'], 'h1,h2,h3'),
            'exclude'        => trim((string) $params->get('exclude', '.wayfin-ignore, [data-wayfin-ignore]')),
            'heed'           => trim((string) $params->get('heed', '.wayfin-heed, [data-wayfin-heed]')),
            'minItems'       => $int($params->get('min_items', 2), 1, 50, 2),
            'labelSource'    => $pick((string) $params->get('label_source', 'auto'), ['auto', 'id', 'text'], 'auto'),
            'hyphens'        => (bool) $params->get('hyphens', 1),
            'sepMin'         => $int($params->get('sep_min', 3), 2, 50, 3),
            'trim'           => $pick((string) $params->get('trim', 'soft'), ['off', 'soft', 'all'], 'soft'),
            'fold'           => (bool) $params->get('fold', 1),
            'timeLeft'       => (bool) $params->get('time_left', 1),
            'wpm'            => $int($params->get('wpm', 230), 60, 1000, 230),
            'mode'           => $mode,
            'stickyTop'      => $stickyTop,
            'stickySelector' => $mode === 'sticky' ? trim((string) $params->get('sticky_selector', '')) : '',
            'offset'         => $int($params->get('link_offset', 96), 0, 600, 96),
            'smooth'         => (bool) $params->get('smooth', 1),
            'fish'           => (bool) $params->get('fish', 1),
            'species'        => $species,
            'speciesImage'   => $image,
            'bubbles'        => (bool) $params->get('bubbles', 1),
            'ping'           => (bool) $params->get('ping', 1),
            'pingSound'      => (bool) $params->get('ping_sound', 1),
            'pingVolume'     => $int($params->get('ping_volume', 40), 0, 100, 40),
            'flourish'       => (bool) $params->get('flourish', 1),
            'school'         => (bool) $params->get('school', 1),
            'quitSchool'     => (bool) $params->get('quit_school', 1),
            'minimize'       => (bool) $params->get('minimize', 1),
            'rail'           => $rail,
            'resume'         => (bool) $params->get('resume', 1),
            'readMarks'      => (bool) $params->get('read_marks', 1),
            'remember'       => (bool) $params->get('remember', 1),
            'memoryDays'     => $int($params->get('memory_days', 30), 1, 365, 30),
            'progress'       => $progress,
            'copyLink'       => (bool) $params->get('copy_link', 1),
            'backTop'        => (bool) $params->get('back_top', 1),
            'keys'           => (bool) $params->get('keys', 1),
            'keyHint'        => (bool) $params->get('key_hint', 1),
            'updateHash'     => (bool) $params->get('update_hash', 1),
            'mobile'         => $mobile,
            'breakpoint'     => $int($params->get('breakpoint', 992), 0, 3000, 992),
            'i18n'           => [
                'nav'       => $text((string) $params->get('nav_label', ''), 'MOD_WAYFIN_NAV_LABEL'),
                'toast'     => $text((string) $params->get('toast_text', ''), 'MOD_WAYFIN_TOAST'),
                'toastFail' => $text((string) $params->get('text_toast_fail', ''), 'MOD_WAYFIN_TOAST_FAIL'),
                'surface'   => $text((string) $params->get('back_top_label', ''), 'MOD_WAYFIN_SURFACE'),
                'hint'      => $text((string) $params->get('text_hint', ''), 'MOD_WAYFIN_HINT', 2),
                'timeLeft'  => $text((string) $params->get('text_time_left', ''), 'MOD_WAYFIN_TIME_LEFT', 1),
                'timeLess'  => $text((string) $params->get('text_time_less', ''), 'MOD_WAYFIN_TIME_LESS'),
                'timeDone'  => $text((string) $params->get('time_done', ''), 'MOD_WAYFIN_TIME_DONE'),
                'welcome'   => $text((string) $params->get('text_welcome', ''), 'MOD_WAYFIN_WELCOME', 1),
                'resume'    => $text((string) $params->get('text_resume', ''), 'MOD_WAYFIN_RESUME'),
                'dismiss'   => $text((string) $params->get('text_dismiss', ''), 'MOD_WAYFIN_DISMISS'),
                'read'      => $text((string) $params->get('text_read', ''), 'MOD_WAYFIN_READ'),
                'quit'      => $text((string) $params->get('text_quit', ''), 'MOD_WAYFIN_QUIT'),
                'quitLabel' => $text((string) $params->get('text_quit_aria', ''), 'MOD_WAYFIN_QUIT_ARIA'),
                'quitDone'  => $text((string) $params->get('text_quit_done', ''), 'MOD_WAYFIN_QUIT_DONE'),
                'minimize'  => $text((string) $params->get('text_minimize', ''), 'MOD_WAYFIN_MINIMIZE'),
                'restore'   => $text((string) $params->get('text_restore', ''), 'MOD_WAYFIN_RESTORE'),
                'copy'      => $text((string) $params->get('text_copy', ''), 'MOD_WAYFIN_COPY_ARIA', 1),
                'wrasseIn'  => Text::_('MOD_WAYFIN_WRASSE_IN'),
                'wrasseOut' => Text::_('MOD_WAYFIN_WRASSE_OUT'),
            ],
        ];

        $classes = ['wayfin', 'wayfin--' . $side, 'wayfin--' . $mode, 'wayfin--' . $theme, 'wayfin--m-' . $mobile];

        if ($progress) {
            $classes[] = 'wayfin--progress';
        }

        if ($rail === 'lateral') {
            $classes[] = 'wayfin--lateral';
        }

        if ($anim !== 'none') {
            $classes[] = 'wf-anim';
            $classes[] = 'wf-from-' . $anim;

            if ($params->get('stagger', 1)) {
                $classes[] = 'wayfin--stagger';
            }
        }

        $sfx = trim((string) $params->get('moduleclass_sfx', ''));

        if ($sfx !== '') {
            $classes[] = $sfx;
        }

        $style = ['--wf-top:' . $stickyTop . 'px'];
        $mobileTop = trim((string) $params->get('mobile_top', ''));

        if ($mobileTop !== '' && is_numeric($mobileTop)) {
            $style[] = '--wf-mtop:' . $int($mobileTop, 0, 600, 0) . 'px';
        }
        $width = trim((string) $params->get('width', '16rem'));

        if (preg_match('/^\d+(\.\d+)?(rem|em|px|vw|ch|%)$/', $width)) {
            $style[] = '--wf-width:' . $width;
        }

        if ($anim !== 'none') {
            $style[] = '--wf-dur:' . $int($params->get('duration', 600), 0, 5000, 600) . 'ms';
            $style[] = '--wf-delay:' . $int($params->get('delay', 150), 0, 5000, 150) . 'ms';
        }

        $accent = trim((string) $params->get('accent', ''));

        if (preg_match('/^#([0-9a-f]{3}|[0-9a-f]{6})$/i', $accent)) {
            $style[] = '--wf-accent:' . $accent;
        }

        $data['wayfinId']      = 'wayfin-' . (int) $data['module']->id;
        $data['wayfinConfig']  = $config;
        $data['wayfinClasses'] = implode(' ', $classes);
        $data['wayfinStyle']   = implode(';', $style) . ';';

        return $data;
    }
}
