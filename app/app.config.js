// Розширює app.json: ключ Google Maps береться з .env (файл не в git).
module.exports = ({ config }) => {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) console.warn('GOOGLE_MAPS_API_KEY не задано: карта на Android буде порожньою.');
  return {
    ...config,
    android: { ...config.android, config: { ...(config.android?.config ?? {}), googleMaps: { apiKey: key } } },
  };
};
