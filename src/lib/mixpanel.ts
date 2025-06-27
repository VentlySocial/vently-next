import mixpanel from 'mixpanel-browser';
 
const MIXPANEL_TOKEN = "b6459499719e3ec58e05053cf82db316"
 
export const initMixpanel = () => {
  if (!MIXPANEL_TOKEN) {
    console.warn('Mixpanel token is missing! Check your .env file.');
    return;
  }
 
  mixpanel.init(MIXPANEL_TOKEN, { autocapture: true });
}