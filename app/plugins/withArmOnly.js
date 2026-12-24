// Builds only for ARM chips (all real phones). Drops x86/x86_64 native libs, e.g. the ~23 MB of
// ML Kit OCR code, which are only needed by emulators. Survives `expo prebuild --clean`.
const { withGradleProperties } = require('expo/config-plugins');

const ARCHS = 'armeabi-v7a,arm64-v8a';

module.exports = function withArmOnly(config) {
  return withGradleProperties(config, (cfg) => {
    const props = cfg.modResults;
    const existing = props.find((p) => p.type === 'property' && p.key === 'reactNativeArchitectures');
    if (existing) existing.value = ARCHS;
    else props.push({ type: 'property', key: 'reactNativeArchitectures', value: ARCHS });
    return cfg;
  });
};
