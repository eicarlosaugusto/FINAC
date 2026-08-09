export const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.protocolo.nutricaootreino";

export const handlePlayStoreRedirect = () => {
  window.open(PLAY_STORE_URL, '_blank', 'noopener,noreferrer');
};
