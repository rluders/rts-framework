import { pt } from '@fumadocs/language/pt';
import { uiTranslations } from 'fumadocs-ui/i18n';
import { i18n } from '@/lib/i18n';

export const translations = i18n
  .translations()
  .extend(uiTranslations())
  .preset('pt-br', pt())
  .add({
    'pt-br': {
      displayName: 'Português (Brasil)',
    },
  });
