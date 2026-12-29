/**
 * Single place to rename or rebrand the application.
 * Change `name` and `shortName` here to update UI headings, titles, and copy.
 */
export const APP_CONFIG = {
  name: 'LughaLink Kenya',
  shortName: 'LughaLink',
  tagline: 'Language recognition and translation focused on Kenya’s local languages.',
  maxInputLength: 2500,
  longTextWarningThreshold: 1200,
  defaultBridgeLanguageId: 'kiswahili',
  defaultTargetLanguageId: 'kiswahili',
  uncertainConfidenceThreshold: 0.65,
  feedbackStorageNotice:
    'Suggestions are sent without your name, email, or phone number and never include your submitted translation text.',
  privacyNotice:
    'Translation history is not saved by default, and submitted text is not logged by the server.',
} as const;
