import { MOBILE_STATIC_QUERY, MOTION_KEY, PIN_QUERY } from '@/stage/motion';

/**
 * Boyamadan önce çalışan tek satır içi betik: hareket tercihini, WebGL
 * desteğini ve sahnelerin sabitlenip sabitlenmeyeceğini <html> üzerine yazar. İçeriği postbuild betiği CSP'ye ekler.
 */
const code = `(function(d){var s=null;try{s=localStorage.getItem('${MOTION_KEY}')}catch(e){}var r=matchMedia('(prefers-reduced-motion: reduce)').matches,m=matchMedia('${MOBILE_STATIC_QUERY}').matches;d.dataset.js='';d.dataset.motion=m||s==='kapali'||(r&&s!=='acik')?'off':'on';d.dataset.gl=!m&&'WebGL2RenderingContext' in window?'wait':'off';if(m)d.dataset.mobileStatic='';if(matchMedia('${PIN_QUERY}').matches)d.dataset.pin=''})(document.documentElement)`;

export function Boot() {
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
