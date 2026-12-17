"""Translate only complete text nodes of the original legal documents."""
import html
import json
from pathlib import Path
import re

BASE = Path(__file__).resolve().parent.parent / 'content'
NOTICE = {
    'en': 'Machine translation for information only. The Portuguese text is the reference version.',
    'es': 'Traducción automática informativa. La versión de referencia es la portuguesa.',
    'fr': 'Traduction automatique à titre informatif. La version portugaise fait référence.',
    'de': 'Maschinelle Übersetzung zur Information. Die portugiesische Fassung ist die Referenz.',
    'ru': 'Машинный перевод для ознакомления. Исходная версия на португальском языке.',
    'ja': '参考用の機械翻訳です。ポルトガル語版が原文です。',
}
KEEP = {'Gustrix Studio','· Gustrix Studio','Last Stand','Ecos da Última Torre',
        'com.gustrix.maroven','Exclusão de conta do Maroven'}
def local_document(key, lang, raw):
    kind, game, _ = key.split('/')
    source = (BASE / 'legal' / game / (kind+'.html')).read_text()
    assert source in raw
    translations = json.loads((BASE/'legal-i18n'/(lang+'.json')).read_text())
    parts = re.split(r'(<[^>]*>)',source)
    for i in range(0,len(parts),2):
        text = parts[i].strip()
        if text in KEEP or '@' in text or not re.search('[a-zA-Z]', text):
            continue
        if not translations.get(text):
            raise ValueError(f'Atualize a tradução de {key} em {lang}: {text[:65]}')
        parts[i] = parts[i].replace(text,html.escape(translations[text]))
    notice = f'<p class="translation-note">{NOTICE[lang]} <a lang="pt-BR" href="../../{kind}/{game}/?original=pt">Português ↗</a></p>'
    return raw.replace(source,'<!--document-body-->'),notice+''.join(parts)
